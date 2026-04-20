import librosa
import numpy as np
import noisereduce as nr
from scipy import signal
import tensorflow as tf
import crepe

def analyze_audio_quality(file_path):
    """Analyze if audio contains musical content vs noise/silence"""
    y, sr = librosa.load(file_path, sr=22050, mono=True)
    
    # Energy analysis
    energy = np.sum(y**2) / len(y)
    
    # Silence detection
    silence_threshold = 0.01
    silence_ratio = np.sum(np.abs(y) < silence_threshold) / len(y)
    
    # Spectral analysis for musical content
    stft = librosa.stft(y)
    spectral_centroid = librosa.feature.spectral_centroid(S=np.abs(stft), sr=sr)[0]
    spectral_rolloff = librosa.feature.spectral_rolloff(S=np.abs(stft), sr=sr)[0]
    
    # Pitch consistency (musical vs noise)
    f0, voiced_flag, voiced_probs = crepe.predict(y, sr, viterbi=True, step_size=10)
    pitch_confidence = np.mean(voiced_probs[voiced_flag])
    voiced_ratio = np.sum(voiced_flag) / len(voiced_flag)
    
    return {
        'energy': energy,
        'silence_ratio': silence_ratio,
        'pitch_confidence': pitch_confidence,
        'voiced_ratio': voiced_ratio,
        'has_music': energy > 0.001 and silence_ratio < 0.8 and pitch_confidence > 0.5 and voiced_ratio > 0.3
    }

def process_audio_enhanced(file_path):
    """Enhanced audio processing with CREPE and Indian music focus"""
    
    # First check audio quality
    quality = analyze_audio_quality(file_path)
    
    if not quality['has_music']:
        return {
            'notation': "🔇 No musical content detected\n\nOnly background noise or silence found. Please:\n• Sing or play clearly\n• Check microphone settings\n• Reduce background noise",
            'confidence': 0,
            'detected_swaras': []
        }
    
    # Load and preprocess
    y, sr = librosa.load(file_path, sr=22050, mono=True)
    y = y / np.max(np.abs(y)) if np.max(np.abs(y)) > 0 else y
    
    # Advanced noise reduction
    y = nr.reduce_noise(y=y, sr=sr, stationary=True, prop_decrease=0.8)
    
    # Indian music frequency range (C3-C7: ~130-2093 Hz)
    sos = signal.butter(6, [130, 2093], btype='band', fs=sr, output='sos')
    y = signal.sosfilt(sos, y)
    
    # CREPE pitch extraction (more accurate than YIN)
    f0, voiced_flag, voiced_probs = crepe.predict(y, sr, viterbi=True, step_size=10)
    times = np.arange(len(f0)) * 0.01  # 10ms steps
    
    # Filter by confidence and voiced segments
    confidence_threshold = 0.7
    valid_mask = (voiced_flag) & (voiced_probs > confidence_threshold) & (f0 > 130) & (f0 < 2093)
    
    if np.sum(valid_mask) < len(f0) * 0.2:  # Less than 20% valid pitch
        return {
            'notation': "🎵 Unclear melody detected\n\nTry:\n• Singing louder and clearer\n• Reducing background noise\n• Using a better microphone",
            'confidence': np.mean(voiced_probs),
            'detected_swaras': []
        }
    
    # Apply smoothing only to valid segments
    f0_smooth = f0.copy()
    f0_smooth[valid_mask] = signal.medfilt(f0[valid_mask], kernel_size=5)
    f0_smooth[~valid_mask] = 0
    
    # Convert to swaras with Indian music context
    swaras, confidence_scores = freq_to_indian_swaras(f0_smooth, times, valid_mask, voiced_probs)
    
    # Format result
    result = format_indian_notation(swaras, times, confidence_scores, quality)
    return result

def freq_to_indian_swaras(frequencies, times, valid_mask, confidence_scores):
    """Convert to Indian swaras with Carnatic/Hindustani context"""
    
    # Detect tonic (Sa) from most frequent stable pitch
    valid_freqs = frequencies[valid_mask & (frequencies > 0)]
    if len(valid_freqs) == 0:
        return [], []
    
    # Find Sa using histogram of stable pitches
    hist, bins = np.histogram(valid_freqs, bins=50)
    sa_freq = bins[np.argmax(hist)]
    
    # Carnatic/Hindustani swar ratios (Just Intonation)
    swar_ratios = {
        'Sa': 1.0, 'ri': 16/15, 'Re': 9/8, 'ga': 6/5, 'Ga': 5/4,
        'Ma': 4/3, 'ma': 45/32, 'Pa': 3/2, 'dha': 8/5, 'Dha': 5/3,
        'ni': 16/9, 'Ni': 15/8
    }
    
    swaras = []
    swara_confidence = []
    
    for i, f in enumerate(frequencies):
        if not valid_mask[i] or f <= 0:
            swaras.append(None)
            swara_confidence.append(0)
            continue
        
        # Find best matching swara across octaves
        best_swara = None
        min_error = float('inf')
        
        for swara, ratio in swar_ratios.items():
            for octave in range(-2, 3):
                target_freq = sa_freq * ratio * (2 ** octave)
                error = abs(f - target_freq) / target_freq
                
                if error < min_error and error < 0.06:  # 6% tolerance for Indian music
                    min_error = error
                    if octave > 0:
                        best_swara = swara.upper() + "'" * octave
                    elif octave < 0:
                        best_swara = swara.lower()
                    else:
                        best_swara = swara
        
        swaras.append(best_swara)
        swara_confidence.append(confidence_scores[i] * (1 - min_error) if best_swara else 0)
    
    return swaras, swara_confidence

def format_indian_notation(swaras, times, confidence_scores, quality):
    """Format for Indian classical music notation"""
    
    valid_swaras = [s for s in swaras if s is not None]
    if not valid_swaras:
        return {
            'notation': "🎵 No clear swaras detected\n\nFor better results:\n• Sing Indian classical phrases\n• Use clear vocal tones\n• Minimize background noise",
            'confidence': 0,
            'detected_swaras': []
        }
    
    # Group consecutive swaras with timing
    groups = []
    current_swara = None
    start_time = 0
    confidence_sum = 0
    count = 0
    
    for i, (swara, conf) in enumerate(zip(swaras, confidence_scores)):
        if swara != current_swara:
            if current_swara and count > 0:
                avg_confidence = confidence_sum / count
                duration = times[i] - start_time
                groups.append((current_swara, start_time, duration, avg_confidence))
            
            current_swara = swara
            start_time = times[i]
            confidence_sum = conf
            count = 1
        else:
            confidence_sum += conf
            count += 1
    
    # Add final group
    if current_swara and count > 0:
        avg_confidence = confidence_sum / count
        duration = times[-1] - start_time
        groups.append((current_swara, start_time, duration, avg_confidence))
    
    # Filter by confidence and duration
    filtered_groups = [(s, st, d, c) for s, st, d, c in groups 
                      if s and c > 0.5 and d > 0.1]
    
    if not filtered_groups:
        return {
            'notation': "🎵 Low confidence detection\n\nTry singing more clearly with sustained notes",
            'confidence': np.mean([c for _, _, _, c in groups if c > 0]),
            'detected_swaras': []
        }
    
    # Create timeline notation
    timeline = []
    for swara, start, duration, conf in filtered_groups:
        mins, secs = divmod(int(start), 60)
        
        # Duration indicators for Indian music
        if duration > 3:
            swara_display = f"{swara}~~~~"  # Deergha (long)
        elif duration > 1.5:
            swara_display = f"{swara}~~"    # Madhya (medium)  
        else:
            swara_display = swara           # Hrasva (short)
        
        confidence_indicator = "●" if conf > 0.8 else "◐" if conf > 0.6 else "○"
        timeline.append(f"{mins:02d}:{secs:02d} {confidence_indicator} {swara_display}")
    
    # Summary
    unique_swaras = list(set([s for s, _, _, _ in filtered_groups]))
    total_duration = times[-1]
    mins, secs = divmod(int(total_duration), 60)
    avg_confidence = np.mean([c for _, _, _, c in filtered_groups])
    
    notation_text = "\n".join(timeline)
    notation_text += f"\n\n🎼 Duration: {mins}:{secs:02d}"
    notation_text += f"\n🎯 Confidence: {avg_confidence:.1%}"
    notation_text += f"\n🎵 Swaras: {' '.join(unique_swaras)}"
    
    return {
        'notation': notation_text,
        'confidence': avg_confidence,
        'detected_swaras': unique_swaras
    }
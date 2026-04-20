import librosa
import numpy as np
import noisereduce as nr
from scipy import signal

def analyze_audio_quality(file_path):
    """Analyze if audio contains musical content vs noise/silence"""
    y, sr = librosa.load(file_path, sr=22050, mono=True)
    
    # Energy analysis
    energy = np.sum(y**2) / len(y)
    
    # Silence detection
    silence_threshold = 0.01
    silence_ratio = np.sum(np.abs(y) < silence_threshold) / len(y)
    
    # Pitch extraction for musical content detection
    f0 = librosa.yin(y, fmin=130, fmax=2093, sr=sr, frame_length=2048)
    valid_pitch_ratio = np.sum(f0 > 0) / len(f0)
    
    # Spectral features
    spectral_centroid = np.mean(librosa.feature.spectral_centroid(y=y, sr=sr))
    
    # Musical content criteria
    has_music = (
        energy > 0.001 and 
        silence_ratio < 0.7 and 
        valid_pitch_ratio > 0.2 and
        spectral_centroid > 200
    )
    
    return {
        'energy': energy,
        'silence_ratio': silence_ratio,
        'pitch_confidence': valid_pitch_ratio,
        'voiced_ratio': valid_pitch_ratio,
        'has_music': has_music
    }

def process_audio_enhanced(file_path):
    """Enhanced audio processing with quality checks"""
    
    # Check audio quality first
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
    
    # Enhanced noise reduction
    y = nr.reduce_noise(y=y, sr=sr, stationary=True, prop_decrease=0.8)
    
    # Indian music frequency range filter
    sos = signal.butter(6, [130, 2093], btype='band', fs=sr, output='sos')
    y = signal.sosfilt(sos, y)
    
    # Pitch extraction with higher resolution
    f0 = librosa.yin(y, fmin=130, fmax=2093, sr=sr, frame_length=4096, hop_length=512)
    times = librosa.frames_to_time(np.arange(len(f0)), sr=sr, hop_length=512)
    
    # Filter valid pitches
    valid_mask = f0 > 0
    
    if np.sum(valid_mask) < len(f0) * 0.15:  # Less than 15% valid pitch
        return {
            'notation': "🎵 Unclear melody detected\n\nTry:\n• Singing louder and clearer\n• Reducing background noise\n• Using sustained notes",
            'confidence': quality['pitch_confidence'],
            'detected_swaras': []
        }
    
    # Smooth pitch contour
    f0_smooth = f0.copy()
    f0_smooth[valid_mask] = signal.medfilt(f0[valid_mask], kernel_size=5)
    f0_smooth[~valid_mask] = 0
    
    # Convert to Indian swaras
    swaras = freq_to_indian_swaras(f0_smooth, times, valid_mask)
    
    # Format result
    result = format_indian_notation(swaras, times, quality)
    return result

def freq_to_indian_swaras(frequencies, times, valid_mask):
    """Convert to Indian swaras with Carnatic/Hindustani context"""
    
    # Auto-detect Sa from most stable frequency
    valid_freqs = frequencies[valid_mask & (frequencies > 0)]
    if len(valid_freqs) == 0:
        return []
    
    # Find Sa using histogram of stable pitches
    hist, bins = np.histogram(valid_freqs, bins=30)
    sa_freq = bins[np.argmax(hist)]
    
    # Carnatic/Hindustani swar ratios
    swar_ratios = {
        'Sa': 1.0, 'ri': 16/15, 'Re': 9/8, 'ga': 6/5, 'Ga': 5/4,
        'Ma': 4/3, 'ma': 45/32, 'Pa': 3/2, 'dha': 8/5, 'Dha': 5/3,
        'ni': 16/9, 'Ni': 15/8
    }
    
    swaras = []
    
    for i, f in enumerate(frequencies):
        if not valid_mask[i] or f <= 0:
            swaras.append(None)
            continue
        
        # Find best matching swara
        best_swara = None
        min_error = float('inf')
        
        for swara, ratio in swar_ratios.items():
            for octave in range(-2, 3):
                target_freq = sa_freq * ratio * (2 ** octave)
                error = abs(f - target_freq) / target_freq
                
                if error < min_error and error < 0.08:  # 8% tolerance
                    min_error = error
                    if octave > 0:
                        best_swara = swara.upper() + "'" * octave
                    elif octave < 0:
                        best_swara = swara.lower()
                    else:
                        best_swara = swara
        
        swaras.append(best_swara)
    
    return swaras

def format_indian_notation(swaras, times, quality):
    """Format for Indian classical music notation"""
    
    valid_swaras = [s for s in swaras if s is not None]
    if not valid_swaras:
        return {
            'notation': "🎵 No clear swaras detected\n\nFor better results:\n• Sing Indian classical phrases\n• Use clear vocal tones\n• Minimize background noise",
            'confidence': 0,
            'detected_swaras': []
        }
    
    # Group consecutive swaras
    groups = []
    current_swara = None
    start_time = 0
    
    for i, swara in enumerate(swaras):
        if swara != current_swara:
            if current_swara:
                duration = times[i] - start_time
                groups.append((current_swara, start_time, duration))
            current_swara = swara
            start_time = times[i]
    
    # Add final group
    if current_swara:
        duration = times[-1] - start_time
        groups.append((current_swara, start_time, duration))
    
    # Filter short/invalid notes
    filtered_groups = [(s, st, d) for s, st, d in groups 
                      if s and d > 0.1]
    
    if not filtered_groups:
        return {
            'notation': "🎵 Notes too brief to detect\n\nTry singing with longer, sustained notes",
            'confidence': quality['pitch_confidence'],
            'detected_swaras': []
        }
    
    # Create timeline
    timeline = []
    for swara, start, duration in filtered_groups:
        mins, secs = divmod(int(start), 60)
        
        # Duration indicators
        if duration > 2:
            swara_display = f"{swara}~~~"  # Long
        elif duration > 1:
            swara_display = f"{swara}~~"   # Medium  
        else:
            swara_display = swara          # Short
        
        timeline.append(f"{mins:02d}:{secs:02d} {swara_display}")
    
    # Summary
    unique_swaras = list(set([s for s, _, _ in filtered_groups]))
    total_duration = times[-1]
    mins, secs = divmod(int(total_duration), 60)
    
    notation_text = "\n".join(timeline)
    notation_text += f"\n\n🎼 Duration: {mins}:{secs:02d}"
    notation_text += f"\n🎯 Quality: {'Good' if quality['has_music'] else 'Poor'}"
    notation_text += f"\n🎵 Swaras: {' '.join(unique_swaras)}"
    
    return {
        'notation': notation_text,
        'confidence': quality['pitch_confidence'],
        'detected_swaras': unique_swaras
    }
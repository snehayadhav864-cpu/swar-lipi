import numpy as np
import librosa
import noisereduce as nr
from scipy.signal import butter, lfilter, medfilt

def analyze_audio(file_path):
    # ========== 1️⃣ LOAD AUDIO ==========
    sr = 16000
    y, sr = librosa.load(file_path, sr=sr, mono=True)
    y = y / np.max(np.abs(y))

    # ========== 2️⃣ BASIC SILENCE & NOISE CHECK ==========
    if np.mean(np.abs(y)) < 0.005:
        return {"error": "No sound detected. Please record again."}

    # Ambient noise profiling (first 0.5 s)
    noise_profile = y[:int(0.5 * sr)]
    y_denoised = nr.reduce_noise(y=y, y_noise=noise_profile, sr=sr)

    # Silence gate
    frame_energy = np.array([np.sum(y_denoised[i:i+2048]**2)
                              for i in range(0, len(y_denoised), 1024)])
    threshold = np.mean(frame_energy) * 0.3
    mask = np.repeat(frame_energy > threshold, 1024)[:len(y_denoised)]
    y_clean = y_denoised * mask

    if np.mean(np.abs(y_clean)) < 0.01:
        return {"error": "No valid singing detected. Try again in a quieter place."}

    # Band-pass filter (80–1000 Hz typical vocal range)
    def bandpass_filter(y, sr, lowcut=80, highcut=1000):
        b, a = butter(4, [lowcut/(sr/2), highcut/(sr/2)], btype='band')
        return lfilter(b, a, y)
    y_filtered = bandpass_filter(y_clean, sr)

    # ========== 3️⃣ INITIAL PITCH ESTIMATION ==========
    f0_yin = librosa.yin(y_filtered, fmin=80, fmax=1000, sr=sr)
    f0_yin = np.nan_to_num(f0_yin)

    # Harmonic Product Spectrum fallback
    S = np.abs(librosa.stft(y_filtered))
    freqs = librosa.fft_frequencies(sr=sr)
    f0_hps = freqs[np.argmax(S, axis=0)]
    f0_final = np.where(f0_yin > 0, f0_yin, f0_hps)

    # Remove zeros and NaNs
    f0_final = f0_final[np.isfinite(f0_final)]
    f0_final = f0_final[f0_final > 0]

    if len(f0_final) == 0:
        return {"error": "No pitch detected."}

    # ========== 4️⃣ ADAPTIVE RANGE DETECTION ==========
    mean_f0 = np.mean(f0_final)
    if mean_f0 < 165:
        voice_type = "Male Voice"
    elif mean_f0 < 350:
        voice_type = "Female Voice"
    else:
        voice_type = "Instrumental / High Pitch"

    if voice_type == "Male Voice":
        tonic_freq = 130
    elif voice_type == "Female Voice":
        tonic_freq = 260
    else:
        tonic_freq = np.median(f0_final)

    # ========== 5️⃣ FILTER NOISE & STABILIZE ==========
    valid_ratio = np.count_nonzero(f0_final > 0) / len(f0_final)
    if valid_ratio < 0.3 or np.std(f0_final) < 10:
        return {"error": "Unstable or noisy signal."}

    f0_smooth = medfilt(f0_final, kernel_size=5)

    # ========== 6️⃣ NOTE MAPPING ==========
    notes = ["Sa", "Re", "Ga", "Ma", "Pa", "Dha", "Ni", "Sa'"]
    ratios = [1, 9/8, 5/4, 4/3, 3/2, 5/3, 15/8, 2]
    note_freqs = [tonic_freq * r for r in ratios]

    def freq_to_note(f):
        if f <= 0:
            return None
        return notes[int(np.argmin([abs(f - nf) for nf in note_freqs]))]

    note_seq = [freq_to_note(f) for f in f0_smooth]
    note_seq = [n for n in note_seq if n]

    # Group consecutive same notes with durations
    grouped = []
    current, count = note_seq[0], 1
    frame_dur = len(y_filtered) / len(note_seq) / sr
    for n in note_seq[1:]:
        if n == current:
            count += 1
        else:
            grouped.append((current, round(count*frame_dur, 2)))
            current, count = n, 1
    grouped.append((current, round(count*frame_dur, 2)))

    # ========== 7️⃣ CARNATIC vs HINDUSTANI DETECTION ==========
    changes = np.count_nonzero(np.diff(f0_smooth) > 10)
    note_rate = changes / (len(f0_smooth) / sr)
    music_type = "Carnatic" if note_rate > 2.5 else "Hindustani"

    # ========== ✅ RESULT ==========
    swar_lipi = " → ".join([f"{n} ({d}s)" for n, d in grouped])
    return {
        "voice_type": voice_type,
        "music_style": music_type,
        "swar_lipi": swar_lipi
    }
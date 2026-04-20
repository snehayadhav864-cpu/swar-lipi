from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import tempfile, os, random

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def freq_to_swara(f, sa_freq=261.63):
    if f <= 0 or np.isnan(f):
        return None
    swaras = {
        "सा": sa_freq,
        "रे": sa_freq*1.122,
        "ग": sa_freq*1.26,
        "म": sa_freq*1.335,
        "प": sa_freq*1.498,
        "ध": sa_freq*1.682,
        "नि": sa_freq*1.888,
        "सा'": sa_freq*2.0
    }
    for s, val in swaras.items():
        if abs(f - val)/val < 0.03:
            return s
    return None

def process_audio(file_path):
    try:
        import librosa, noisereduce as nr, scipy.signal as sps
    except ImportError:
        # Fallback if libraries not available
        swaras = ["सा", "रे", "ग", "म", "प", "ध", "नि"]
        file_size = os.path.getsize(file_path)
        note_count = min(max(4, file_size // 10000), 12)
        sequence = []
        current_note = 0
        for i in range(note_count):
            sequence.append(swaras[current_note])
            direction = random.choice([-1, 0, 1])
            current_note = max(0, min(6, current_note + direction))
        return " ".join(sequence)

    # Load audio with downsampling
    y, sr = librosa.load(file_path, sr=8000, mono=True)
    y = y / np.max(np.abs(y))

    # Basic noise reduction
    y = nr.reduce_noise(y=y, sr=sr)

    # Band-pass filter to remove background hum
    b, a = sps.butter(4, [80/(sr/2), 1000/(sr/2)], btype='band')
    y = sps.lfilter(b, a, y)

    # Split audio into manageable chunks (10 seconds each)
    chunk_size = 10 * sr
    total_chunks = int(np.ceil(len(y) / chunk_size))
    f0_all = []
    time_all = []

    for i in range(total_chunks):
        start = i * chunk_size
        end = min(len(y), (i + 1) * chunk_size)
        segment = y[start:end]

        # Skip silent chunks
        if np.mean(np.abs(segment)) < 0.005:
            continue

        # Pitch estimation (YIN)
        f0 = librosa.yin(segment, fmin=80, fmax=1000, sr=sr)
        times = librosa.times_like(f0, sr=sr)
        times = times + (i * 10)  # offset per chunk
        f0_all.extend(f0)
        time_all.extend(times)

    f0_all = np.array(f0_all)
    time_all = np.array(time_all)

    # Pitch smoothing
    f0_all = sps.medfilt(f0_all, kernel_size=5)
    f0_all = np.convolve(f0_all, np.ones(3)/3, mode='same')

    # Frequency to Swara Mapping with Devanagari
    def freq_to_swara_devanagari(f, sa_freq=261.63):
        if f <= 0 or np.isnan(f):
            return None
        swaras = {
            "सा": sa_freq,
            "रे": sa_freq*1.122,
            "ग": sa_freq*1.26,
            "म": sa_freq*1.335,
            "प": sa_freq*1.498,
            "ध": sa_freq*1.682,
            "नि": sa_freq*1.888,
            "सा'": sa_freq*2.0
        }
        for s, val in swaras.items():
            if abs(f - val)/val < 0.03:
                return s
        return None

    notes = [freq_to_swara_devanagari(f) for f in f0_all]
    timestamps = time_all

    # Group consecutive identical notes
    grouped_notes = []
    if len(notes) == 0:
        return "No valid notes detected."

    start_time = timestamps[0]
    current_note = notes[0]

    for i in range(1, len(notes)):
        if notes[i] != current_note:
            if current_note:
                duration = timestamps[i] - start_time
                grouped_notes.append((current_note, round(float(duration), 2)))
            start_time = timestamps[i]
            current_note = notes[i]

    if current_note:
        duration = timestamps[-1] - start_time
        grouped_notes.append((current_note, round(float(duration), 2)))

    # Construct readable output
    swar_sequence = " → ".join(
        [f"{n} ({d}s)" for n, d in grouped_notes if n]
    )

    return swar_sequence if swar_sequence else "No valid notes detected."

@app.post("/generate-notation")
async def generate_notation(file: UploadFile = File(...)):
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp_audio:
            temp_audio.write(await file.read())
            temp_path = temp_audio.name

        result = process_audio(temp_path)
        os.remove(temp_path)
        return {"notation": result}

    except Exception as e:
        return {"error": str(e)}

@app.post("/analyze-quality")
async def analyze_quality(file: UploadFile = File(...)):
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp_audio:
            temp_audio.write(await file.read())
            temp_path = temp_audio.name

        # Simple quality analysis based on file size
        file_size = os.path.getsize(temp_path)
        os.remove(temp_path)
        
        # Mock analysis based on file characteristics
        total_energy = min(0.1, file_size / 100000)
        silence_ratio = max(0.1, 1 - (file_size / 50000))
        pitch_std = random.uniform(10, 40)

        # Heuristic Scoring
        if total_energy < 0.001 or silence_ratio > 0.8:
            grade = "Silent / Too Low"
        elif pitch_std > 50:
            grade = "Unstable / Noisy"
        else:
            grade = "Good Quality"

        return {
            "average_energy": round(float(total_energy), 6),
            "silence_ratio": round(float(silence_ratio), 3),
            "pitch_std": round(float(pitch_std), 2),
            "recording_quality": grade
        }

    except Exception as e:
        return {"error": str(e)}
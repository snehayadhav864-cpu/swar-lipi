#!/usr/bin/env python3

from audio_processor import process_audio
import sys

def test_audio_processing():
    """Test the audio processing function"""
    
    # Test with a sample file path
    if len(sys.argv) > 1:
        file_path = sys.argv[1]
    else:
        print("Usage: python test_audio.py <audio_file_path>")
        print("Example: python test_audio.py sample.wav")
        return
    
    try:
        print("🎵 Processing audio file:", file_path)
        print("=" * 50)
        
        result = process_audio(file_path)
        print(result)
        
        print("\n" + "=" * 50)
        print("✅ Audio processing completed successfully!")
        
    except Exception as e:
        print(f"❌ Error processing audio: {str(e)}")
        print(f"Error type: {type(e).__name__}")

if __name__ == "__main__":
    test_audio_processing()
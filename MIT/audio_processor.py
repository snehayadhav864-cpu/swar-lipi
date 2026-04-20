from smart_audio_processor import process_audio_enhanced, analyze_audio_quality

def process_audio(file_path):
    """Main audio processing function with enhanced accuracy"""
    try:
        result = process_audio_enhanced(file_path)
        return result['notation']
    except Exception as e:
        return f"❌ Processing failed: {str(e)}\n\nPlease check audio format and try again."

def freq_to_swaras(frequencies, times, sa_freq=261.63):
    """Convert frequencies to Indian swaras"""
    swar_freqs = {
        'Sa': sa_freq, 'Re': sa_freq * 9/8, 'Ga': sa_freq * 5/4, 
        'Ma': sa_freq * 4/3, 'Pa': sa_freq * 3/2, 
        'Dha': sa_freq * 5/3, 'Ni': sa_freq * 15/8
    }
    
    swaras = []
    for f in frequencies:
        if f <= 0:
            swaras.append(None)
            continue
        
        # Find closest swara
        best_swara = None
        min_error = float('inf')
        
        for swara, freq in swar_freqs.items():
            # Check multiple octaves
            for octave in range(-2, 3):
                target_freq = freq * (2 ** octave)
                error = abs(f - target_freq) / target_freq
                
                if error < min_error and error < 0.08:  # 8% tolerance
                    min_error = error
                    if octave > 0:
                        best_swara = swara + "'" * octave
                    elif octave < 0:
                        best_swara = swara.lower()
                    else:
                        best_swara = swara
        
        swaras.append(best_swara)
    
    return swaras

def format_notation(swaras, times):
    """Format swaras for scrollable timeline UI and return detected swaras"""
    if not any(swaras):
        return {
            'notation': "🎵 No melody detected in the audio\n\nPlease try with clearer vocal audio or adjust the input volume.",
            'detected_swaras': []
        }
    
    # Group consecutive identical swaras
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
    
    # Format for timeline display
    timeline_sections = []
    section_duration = 10  # 10-second sections
    current_section = 0
    section_notes = []
    detected_swaras = []
    
    for swara, start, duration in groups:
        if not swara:
            continue
            
        detected_swaras.append(swara)
        section_time = int(start // section_duration)
        
        # New section
        if section_time > current_section:
            if section_notes:
                mins, secs = divmod(current_section * section_duration, 60)
                header = f"⏱️ {mins:02d}:{secs:02d} | {' → '.join(section_notes)}"
                timeline_sections.append(header)
            
            section_notes = []
            current_section = section_time
        
        # Add note with duration indicator
        if duration > 2:
            section_notes.append(f"{swara}~~~")  # Long note
        elif duration > 1:
            section_notes.append(f"{swara}~~")   # Medium note
        else:
            section_notes.append(swara)          # Short note
    
    # Add final section
    if section_notes:
        mins, secs = divmod(current_section * section_duration, 60)
        header = f"⏱️ {mins:02d}:{secs:02d} | {' → '.join(section_notes)}"
        timeline_sections.append(header)
    
    # Add summary
    total_duration = times[-1]
    mins, secs = divmod(int(total_duration), 60)
    summary = f"\n🎼 Total Duration: {mins}:{secs:02d}\n📊 Sections: {len(timeline_sections)}"
    
    notation_text = "\n\n".join(timeline_sections) + summary
    
    return {
        'notation': notation_text,
        'detected_swaras': list(set(detected_swaras))  # Unique swaras
    }
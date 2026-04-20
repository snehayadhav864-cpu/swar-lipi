// Accurate Raga Classification based on Swara patterns
export class RagaClassifier {
  private ragaDatabase = {
    'Yaman': {
      swaras: ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि'],
      teevra: ['म'], // Teevra Madhyam
      komal: [],
      vadi: 'ग',
      samvadi: 'नि',
      pakad: ['नि', 'रे', 'ग', 'म', 'प', 'ध', 'नि', 'सा'],
      time: 'night',
      region: 'North India'
    },
    'Brindavani Sarang': {
      swaras: ['सा', 'रे', 'ग', 'प', 'ध', 'नि'],
      teevra: [],
      komal: [],
      vadi: 'रे',
      samvadi: 'प',
      pakad: ['सा', 'रे', 'ग', 'प', 'ध', 'सा'],
      time: 'afternoon',
      region: 'North India',
      missing: ['म', 'नि'] // Varjit swaras
    },
    'Bhairav': {
      swaras: ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि'],
      teevra: [],
      komal: ['रे', 'ध'],
      vadi: 'ध',
      samvadi: 'रे',
      pakad: ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि', 'सा'],
      time: 'morning',
      region: 'North India'
    },
    'Bhupali': {
      swaras: ['सा', 'रे', 'ग', 'प', 'ध'],
      teevra: [],
      komal: [],
      vadi: 'ग',
      samvadi: 'ध',
      pakad: ['सा', 'रे', 'ग', 'प', 'ध', 'सा'],
      time: 'evening',
      region: 'North India',
      missing: ['म', 'नि']
    },
    'Malkauns': {
      swaras: ['सा', 'ग', 'म', 'ध', 'नि'],
      teevra: [],
      komal: ['ग', 'ध', 'नि'],
      vadi: 'म',
      samvadi: 'सा',
      pakad: ['सा', 'ग', 'म', 'ध', 'नि', 'सा'],
      time: 'night',
      region: 'North India',
      missing: ['रे', 'प']
    },
    'Darbari': {
      swaras: ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि'],
      teevra: [],
      komal: ['रे', 'ग', 'ध', 'नि'],
      vadi: 'रे',
      samvadi: 'प',
      pakad: ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि', 'सा'],
      time: 'night',
      region: 'North India'
    }
  }

  classifyRaga(swaras: string[], frequencies: number[]): {
    raga: string
    confidence: number
    reasoning: string[]
  } {
    const uniqueSwaras = Array.from(new Set(swaras))
    const swaraPattern = this.analyzeSwaraPattern(swaras)
    
    console.log('Analyzing swaras:', uniqueSwaras)
    console.log('Swara pattern:', swaraPattern)
    
    let bestMatch = { raga: 'Unknown', confidence: 0, reasoning: ['No clear pattern found'] }
    
    for (const [ragaName, ragaData] of Object.entries(this.ragaDatabase)) {
      const match = this.calculateRagaMatch(uniqueSwaras, swaraPattern, ragaData, ragaName)
      
      console.log(`${ragaName} match:`, match)
      
      if (match.confidence > bestMatch.confidence) {
        bestMatch = match
      }
    }
    
    return bestMatch
  }

  private analyzeSwaraPattern(swaras: string[]) {
    const pattern = {
      frequency: {} as Record<string, number>,
      transitions: {} as Record<string, number>,
      sequences: [] as string[]
    }
    
    // Count swara frequencies
    swaras.forEach(swara => {
      pattern.frequency[swara] = (pattern.frequency[swara] || 0) + 1
    })
    
    // Analyze transitions
    for (let i = 0; i < swaras.length - 1; i++) {
      const transition = `${swaras[i]}-${swaras[i + 1]}`
      pattern.transitions[transition] = (pattern.transitions[transition] || 0) + 1
    }
    
    // Find common sequences
    for (let i = 0; i < swaras.length - 2; i++) {
      const sequence = swaras.slice(i, i + 3).join('-')
      pattern.sequences.push(sequence)
    }
    
    return pattern
  }

  private calculateRagaMatch(
    detectedSwaras: string[], 
    pattern: any, 
    ragaData: any, 
    ragaName: string
  ): { raga: string, confidence: number, reasoning: string[] } {
    
    const reasoning: string[] = []
    let confidence = 0
    
    // Check for missing essential swaras
    const missingSwaras = ragaData.swaras.filter((swara: string) => !detectedSwaras.includes(swara))
    const extraSwaras = detectedSwaras.filter((swara: string) => !ragaData.swaras.includes(swara))
    
    // Base confidence from swara presence
    const swaraMatch = (ragaData.swaras.length - missingSwaras.length) / ragaData.swaras.length
    confidence += swaraMatch * 0.4
    
    if (swaraMatch > 0.7) {
      reasoning.push(`Good swara match (${Math.round(swaraMatch * 100)}%)`)
    }
    
    // Special case for Brindavani Sarang
    if (ragaName === 'Brindavani Sarang') {
      // Check for characteristic patterns
      const hasReGaPa = detectedSwaras.includes('रे') && detectedSwaras.includes('ग') && detectedSwaras.includes('प')
      const noMadhyam = !detectedSwaras.includes('म') || pattern.frequency['म'] < 2
      const strongRe = pattern.frequency['रे'] > pattern.frequency['सा'] * 0.5
      
      if (hasReGaPa) {
        confidence += 0.3
        reasoning.push('Has Re-Ga-Pa characteristic')
      }
      
      if (noMadhyam) {
        confidence += 0.2
        reasoning.push('Madhyam is varjit (absent/minimal)')
      }
      
      if (strongRe) {
        confidence += 0.1
        reasoning.push('Strong Rishabh (vadi swara)')
      }
      
      // Check for Sarang family characteristics
      const sarangPattern = ['सा', 'रे', 'ग', 'प', 'ध'].every(swara => detectedSwaras.includes(swara))
      if (sarangPattern) {
        confidence += 0.2
        reasoning.push('Matches Sarang family pattern')
      }
    }
    
    // Penalty for extra swaras not in raga
    if (extraSwaras.length > 0) {
      confidence -= extraSwaras.length * 0.1
      reasoning.push(`Extra swaras detected: ${extraSwaras.join(', ')}`)
    }
    
    // Check for varjit (forbidden) swaras
    if (ragaData.missing) {
      const forbiddenPresent = ragaData.missing.filter((swara: string) => 
        detectedSwaras.includes(swara) && pattern.frequency[swara] > 2
      )
      
      if (forbiddenPresent.length === 0) {
        confidence += 0.15
        reasoning.push('Correctly avoids varjit swaras')
      } else {
        confidence -= 0.2
        reasoning.push(`Contains forbidden swaras: ${forbiddenPresent.join(', ')}`)
      }
    }
    
    // Vadi swara prominence
    if (ragaData.vadi && pattern.frequency[ragaData.vadi]) {
      const frequencyValues = Object.values(pattern.frequency) as number[]
      const vadiProminence = pattern.frequency[ragaData.vadi] / Math.max(...frequencyValues)
      if (vadiProminence > 0.3) {
        confidence += 0.1
        reasoning.push(`Vadi swara ${ragaData.vadi} is prominent`)
      }
    }
    
    return {
      raga: ragaName,
      confidence: Math.max(0, Math.min(1, confidence)),
      reasoning
    }
  }

  // Helper method to get raga information
  getRagaInfo(ragaName: string) {
    return this.ragaDatabase[ragaName as keyof typeof this.ragaDatabase] || null
  }
}
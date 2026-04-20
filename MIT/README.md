# 🎵 Swar LIPI

**Preserving Heritage, One Swara at a Time**

A lightweight, culturally-rooted web application that converts Indian classical and folk music into digital notation (Sa Re Ga Ma) in real-time.

## ✨ Features

- 🎧 **Audio-to-Notation Conversion**: Record or upload music and get Indian notation
- 🧠 **AI-Powered Analysis**: Frequency mapping to Swar notation
- 🏷️ **Metadata Tagging**: Region, Raga, Language, Instrument classification
- 🎼 **Folk Music Archive**: Searchable database of traditional compositions
- 🔐 **User Authentication**: Secure login with Supabase
- 📱 **Responsive Design**: Beautiful UI with Indian aesthetic

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/swar-lipi.git
   cd swar-lipi
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local with your Supabase credentials
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open [http://localhost:3000](http://localhost:3000)**

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Backend**: Supabase (Auth, Database, Storage)
- **Audio Processing**: Web Audio API, Essentia.js
- **Deployment**: Vercel

## 🎨 Design Philosophy

Swar LIPI blends traditional Indian artistry with modern minimalism:
- Warm color palette: Saffron, Vermillion, Gold, Ivory
- Indian-inspired typography and iconography
- Subtle animations and micro-interactions
- Spiritual and calming user experience

## 📱 Pages Structure

- **Homepage**: Hero with floating swaras and quick actions
- **About**: Cultural significance and mission
- **Features**: Detailed feature explanations
- **Archive**: Searchable folk music database
- **Dashboard**: User recordings and generated sheets
- **Admin**: Content management and analytics

## 🔐 Authentication

Uses Supabase Auth with support for:
- Email/Password
- Google OAuth
- Role-based access (User/Admin)

## 🎵 Audio Processing

The app processes audio through:
1. Web Audio API for recording
2. Pitch extraction using Essentia.js
3. Frequency-to-Swar mapping algorithm
4. Real-time notation generation

## 🌍 Cultural Impact

Aligned with UN SDGs:
- **SDG 4**: Quality Education (Music learning)
- **SDG 9**: Innovation (Digital preservation)
- **SDG 10**: Reduced Inequalities (Accessible tools)
- **SDG 11**: Cultural Heritage (Preservation)

## 🤝 Contributing

We welcome contributions! Please read our contributing guidelines and submit pull requests.

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- Indian classical music traditions
- Open source audio processing libraries
- Cultural preservation initiatives

---

*"When technology listens to culture, heritage sings again."*
# 🌌 Terllo | Workspace Operating System

**Terllo** is a premium, high-performance project management application inspired by Trello, designed for modern, intelligence-driven teams. It leverages real-time updates, activity tracking, and a stunning "Workspace OS" aesthetic to keep your mission on track.

---

## ✨ Features

- **🚀 Real-time Synchronization**: Powered by Firebase Firestore, your board updates live across all connected devices.
- **🌍 Bilingual Intelligence (i18n)**: Native support for English and Arabic with a seamless RTL/LTR layout toggle.
- **📊 Activity Feed**: A global 'Intelligence Feed' monitors all workspace activity, keeping team members in sync.
- **🎨 Premium Aesthetics**: Dark-mode-first design with glassmorphism, smooth micro-animations, and custom-crafted typography.
- **🔐 Secure Architecture**: Firebase Authentication integration with private workspaces and role-based board invitations.
- **🖱️ Intuitive Kanban**: Drag-and-drop task management powered by `@dnd-kit`.

---

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Database / Auth**: [Firebase](https://firebase.google.com/)
- **Forms**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **Modals**: [SweetAlert2](https://sweetalert2.github.io/)
- **Drag & Drop**: [@dnd-kit](https://dnd-kit.com/)

---

## 🏁 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/mahmoudhussein6/terllo-clone.git
cd terllo-clone
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Firebase
Create a `.env` file in the root directory and add your Firebase configurations:
```env
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Run Locally
```bash
npm run dev
```

---

## ✅ SEO Optimizations

This project implements SEO best practices, including:
- **Semantic HTML5** for accessibility and search engine visibility.
- **Dynamic Meta Tags**: Including Open Graph titles and descriptions for rich social media sharing.
- **RTL Support**: Full compatibility for Arabic language indexing.
- **Performance Focused**: Minimal bundle size and optimized asset loading with Vite.

---

## 📄 License

This project is open-source and available under the MIT License.

---

*Engineered with precision for the modern web.* 🛸

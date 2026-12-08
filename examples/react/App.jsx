// React / Next.js / Remix / Vite
// npm i github:abbosjon-dev/NexUI
import { useEffect, useRef } from 'react';
import 'nexui/css';                                   // yoki faqat kerakli: 'nexui/css/modules/button.css'
import { init, Modal, toast, setLocale, toggleTheme } from 'nexui';

export default function App() {
  const modal = useRef(null);
  // Bir marta chaqiriladi. Event delegation sababli React keyin chizgan elementlar ham ishlaydi.
  useEffect(() => { init({ locale: 'uz' }); }, []);

  return (
    <main className="nx-container nx-py-8 nx-stack">
      <div className="nx-cluster">
        <button className="nx-btn nx-btn-primary" onClick={() => toast.success('Saqlandi!')}>Toast</button>
        <button className="nx-btn nx-btn-outline" onClick={() => Modal.open(modal.current)}>Modal</button>
        <button className="nx-btn nx-btn-ghost" onClick={toggleTheme}>Theme</button>
        <select className="nx-select" style={{ width: 'auto' }} onChange={(e) => setLocale(e.target.value)}>
          <option value="uz">Oʻzbekcha</option><option value="ru">Русский</option><option value="en">English</option>
        </select>
      </div>

      <div ref={modal} className="nx-modal" aria-hidden="true">
        <div className="nx-modal-content">
          <div className="nx-modal-header">
            <h3 className="nx-modal-title">React modal</h3>
            <button className="nx-close" data-nx-dismiss="modal" aria-label="Close">×</button>
          </div>
          <div className="nx-modal-body">NexUI + React</div>
        </div>
      </div>
    </main>
  );
}

// Next.js (App Router): komponent boshiga 'use client' qo'shing; CSS'ni app/layout.tsx da import qiling.

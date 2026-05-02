import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';

const colors = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', 
  '#84cc16', '#22c55e', '#10b981', '#14b8a6', 
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', 
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e'
];

export default function Wheel({ items, isSpinning, onSpinComplete }) {
  const canvasRef = useRef(null);
  const [rotation, setRotation] = useState(0);
  // Audio for when item is selected
  const winAudioRef = useRef(null);

  useEffect(() => {
    // Initialize audio
    winAudioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3');
    winAudioRef.current.volume = 0.5;
  }, []);

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    ctx.clearRect(0, 0, width, height);

    if (items.length === 0) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.stroke();
      
      ctx.fillStyle = '#94a3b8';
      ctx.font = '20px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Add items to spin', centerX, centerY);
      return;
    }

    const sliceAngle = (2 * Math.PI) / items.length;

    for (let i = 0; i < items.length; i++) {
      const startAngle = i * sliceAngle;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.stroke();

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px Outfit, sans-serif';
      
      // Shadow for text readability
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      
      const text = items[i].text;
      const maxLength = 15;
      const displayText = text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
      
      ctx.fillText(displayText, radius - 30, 8);
      ctx.restore();
    }
  };

  useEffect(() => {
    drawWheel();
  }, [items]);

  useEffect(() => {
    if (isSpinning && items.length > 0) {
      const sliceAngle = 360 / items.length;
      // Random winner index (0 to items.length - 1)
      const winningIndex = Math.floor(Math.random() * items.length);
      
      // We want the winning slice to end up at the top (270 degrees or -90 degrees visually)
      // The pointer is at the top (270 deg / -90 deg in canvas standard).
      // Standard canvas 0 deg is right (3 o'clock). Top is 270 deg.
      // So the pointer is actually pointing at 270 deg.
      // Our wheel draws from 0 deg rightwards. 
      // The center of slice `i` is at `i * sliceAngle + sliceAngle/2`.
      
      const targetAngleCenter = winningIndex * sliceAngle + sliceAngle / 2;
      
      // We need to rotate the wheel backwards so that targetAngleCenter aligns with 270 degrees.
      // Final rotation = 270 - targetAngleCenter
      const baseRotation = 270 - targetAngleCenter;
      
      // Add extra random jitter within the slice so it doesn't always land perfectly in the center
      const jitter = (Math.random() - 0.5) * (sliceAngle * 0.8);
      
      // Add 5-10 extra full rotations
      const extraRotations = 360 * (5 + Math.floor(Math.random() * 5));
      
      const targetRotation = rotation + extraRotations + ((baseRotation - rotation % 360) + 360) % 360 + jitter;

      setRotation(targetRotation);

      setTimeout(() => {
        if (winAudioRef.current) {
          winAudioRef.current.currentTime = 0;
          winAudioRef.current.play().catch(e => console.log('Audio play prevented', e));
        }
        
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#3b82f6', '#8b5cf6', '#fbbf24', '#ef4444', '#10b981']
        });
        
        onSpinComplete(items[winningIndex]);
      }, 5000); // 5s matches CSS transition
    }
  }, [isSpinning]);

  return (
    <div className="wheel-container">
      <div className="wheel-pointer">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L22 22H2L12 2Z" />
        </svg>
      </div>
      <div className="wheel-center"></div>
      <canvas
        ref={canvasRef}
        width="500"
        height="500"
        className="wheel-canvas"
        style={{ transform: `rotate(${rotation}deg)` }}
      />
    </div>
  );
}

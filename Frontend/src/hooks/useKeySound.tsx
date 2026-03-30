import { useRef } from 'react';

function useKeyboardSound() {
  const lastPlayTime = useRef<number>(0);
  
  const playRandomKeyStrokeSound = () => {
    // Throttle to prevent too many sounds
    const now = Date.now();
    if (now - lastPlayTime.current < 100) return; // 100ms throttle
    lastPlayTime.current = now;
    
    try {
      const soundFiles = [
        "/sound/keystroke1.mp3",
        "/sound/keystroke2.mp3", 
        "/sound/keystroke3.mp3",
        "/sound/keystroke4.mp3"
      ];
      
      const randomSoundFile = soundFiles[Math.floor(Math.random() * soundFiles.length)];
      const audio = new Audio(randomSoundFile);
      
      audio.volume = 0.4;
      audio.preload = 'auto';
      
      console.log("Attempting to play:", randomSoundFile);
      
      audio.play()
        .then(() => {
          console.log("Audio played successfully");
        })
        .catch((error) => {
          console.log("Audio play failed:", error);
        });
        
    } catch (error) {
      console.log("Audio creation failed:", error);
    }
  };

  return { playRandomKeyStrokeSound };
}

export default useKeyboardSound;
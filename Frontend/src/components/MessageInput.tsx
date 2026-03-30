import { useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { useDispatch, useSelector } from 'react-redux'
import useKeyboardSound from "../hooks/useKeySound";
import { type RootState, type AppDispatch } from "../store/Store";
import { sendMessage as sendMessageAction } from "../store/ChatSlice";
import toast from "react-hot-toast";
import { ImageIcon, SendIcon, XIcon } from "lucide-react";

interface MessageData {
  text?: string;
  image?: string;
}

function MessageInput() {
  const { playRandomKeyStrokeSound } = useKeyboardSound();
  const [text, setText] = useState<string>("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const dispatch = useDispatch<AppDispatch>()
  const { isSoundEnabled, selectedUser } = useSelector((state: RootState) => state.chat)

  const handleSendMessage = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!text.trim() && !imagePreview) return;
    if (!selectedUser) return;
    
    if (isSoundEnabled) playRandomKeyStrokeSound();

    const messageData: MessageData = {
      text: text.trim(),
      image: imagePreview || undefined,
    };

    dispatch(sendMessageAction({ 
      messageData, 
      selectedUserId: selectedUser._id 
    }));
    
    setText("");
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Simple compression for large images
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Resize if image is too large (keep aspect ratio)
      const maxWidth = 1200;
      const maxHeight = 900;
      let { width, height } = img;
      
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
      }
      
      canvas.width = width;
      canvas.height = height;
      ctx?.drawImage(img, 0, 0, width, height);
      
      // Convert with moderate compression
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
      setImagePreview(compressedDataUrl);
    };
    
    img.src = URL.createObjectURL(file);
  };

  const removeImage = (): void => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleTextChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setText(e.target.value);
    if (isSoundEnabled) {
      console.log("Playing keystroke sound...");
      playRandomKeyStrokeSound();
    }
  };

  return (
    <div className="p-4 border-t-2 border-black bg-white">
      {imagePreview && (
        <div className="mb-3 flex items-center">
          <div className="relative">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-20 h-20 object-cover border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
            />
            <button
              onClick={removeImage}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 border-2 border-black flex items-center justify-center text-white hover:bg-red-400 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              type="button"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSendMessage} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={handleTextChange}
          className="flex-1 px-4 py-3 border-2 border-black focus:outline-none font-bold bg-white"
          placeholder="Type a message..."
        />

        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleImageChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`px-4 py-3 border-2 border-black font-bold hover:bg-gray-100 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
            imagePreview ? "bg-green-200 text-green-800" : "bg-gray-200 text-gray-800"
          }`}
        >
          <ImageIcon className="w-5 h-5" />
        </button>
        
        <button
          type="submit"
          disabled={!text.trim() && !imagePreview}
          className="px-6 py-3 bg-blue-500 border-2 border-black text-white font-bold hover:bg-blue-400 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <SendIcon className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}

export default MessageInput;

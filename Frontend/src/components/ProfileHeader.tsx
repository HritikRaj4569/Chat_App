import { useState, useRef, type ChangeEvent } from "react";
import { LogOutIcon, VolumeOffIcon, Volume2Icon } from "lucide-react";
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/Store'
import { logout, updateProfile } from '../store/AuthSlice'
import { toggleSound } from '../store/ChatSlice'
import toast from 'react-hot-toast'

const mouseClickSound = new Audio("/sound/keystroke1.mp3");

function ProfileHeader() {
  const dispatch = useDispatch<AppDispatch>()
  const { authUser } = useSelector((state: RootState) => state.auth)
  const { isSoundEnabled } = useSelector((state: RootState) => state.chat)
  
  const [selectedImg, setSelectedImg] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    // basic client-side validation
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onloadend = async () => {
      const base64Image = reader.result as string;
      setSelectedImg(base64Image);

      try {
        setIsUploading(true);
        // use `profilepic` key to match other parts of the app
        // backend will return updated user which AuthSlice handles
        // unwrap to surface errors
        // eslint-disable-next-line @typescript-eslint/no-floating-promises
        await dispatch(updateProfile({ profilepic: base64Image })).unwrap();
        toast.success('Profile updated');
      } catch (err: any) {
        toast.error(err?.message || 'Failed to update profile');
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
  };

  const handleSoundToggle = (): void => {
    // Play click sound before toggling
    mouseClickSound.currentTime = 0; // reset to start
    mouseClickSound.play().catch((error) => console.log("Audio play failed:", error));
    dispatch(toggleSound());
  };

  return (
    <div className="bg-neutral-50 border-2 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* AVATAR */}
          <div className="relative">
            <button
              className="w-16 h-16 border-2 border-black rounded-full overflow-hidden relative group bg-gray-300"
              onClick={() => { if (!isUploading) fileInputRef.current?.click(); }}
              type="button"
            >
              <img
                src={selectedImg || authUser?.profilepic || "/avatar.png"}
                alt="User image"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-white text-xs font-bold">Change</span>
              </div>
              {isUploading && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <span className="text-xs text-white font-bold">Uploading...</span>
                </div>
              )}
            </button>

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {/* USERNAME & ONLINE TEXT */}
          <div className="flex-1">
            <h3 className="text-lg font-bold text-black">{authUser?.name || 'Guest'}</h3>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 border border-black rounded-full"></div>
              <span className="text-sm font-bold text-gray-600">Online</span>
            </div>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex gap-2">
          {/* LOGOUT BTN */}
          <button
            className="p-2 bg-red-500 border-2 border-black hover:bg-red-400 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
            onClick={() => dispatch(logout())}
            title="Logout"
          >
            <LogOutIcon className="w-5 h-5 text-white" />
          </button>

          {/* SOUND TOGGLE BTN */}
          <button
            className={`p-2 border-2 border-black hover:bg-gray-100 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
              isSoundEnabled ? 'bg-green-500 text-white' : 'bg-gray-200 text-black'
            }`}
            onClick={handleSoundToggle}
            title={isSoundEnabled ? 'Disable Sound' : 'Enable Sound'}
          >
            {isSoundEnabled ? (
              <Volume2Icon className="w-5 h-5" />
            ) : (
              <VolumeOffIcon className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProfileHeader
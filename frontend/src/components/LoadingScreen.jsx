import { Dumbbell } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink">
      <div className="flex items-center gap-3 text-ember">
        <Dumbbell className="h-7 w-7 animate-pulse" />
        <span className="text-lg font-semibold text-white">Loading GymPro</span>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <p className="text-sm font-semibold text-ember">404</p>
        <h1 className="mt-2 text-4xl font-black text-white">Page not found</h1>
        <p className="mt-3 text-zinc-400">This route is outside the GymPro floor plan.</p>
        <Link to="/app/dashboard" className="mt-6 inline-flex">
          <Button>Back to dashboard</Button>
        </Link>
      </div>
    </div>
  );
}

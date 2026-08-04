import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import TaskManagement from './page/TaskManagement';

// ─── Root layout (if you need a shared shell later, add it here) ──
function RootLayout() {
  return <Outlet />;
}

// ─── Router Definition ───────────────────────────────────────────
const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <TaskManagement />,
      },
    ],
  },
]);

// ─── App ─────────────────────────────────────────────────────────
export default function App() {
  return <RouterProvider router={router} />;
}

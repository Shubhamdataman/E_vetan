import { Outlet, Navigate } from 'react-router-dom';
import { useAuthContext } from '@dataman-erp/shared-ts';
const ProtectedRoute = () => {
  const { isAuthenticated } = useAuthContext();

  // If user is not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // Otherwise, render the child routes (protected content)
  return (
    <div>
      {/* You can add common layout elements like headers here */}
      <Outlet />
    </div>
  );
};

export default ProtectedRoute;

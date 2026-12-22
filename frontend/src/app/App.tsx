import { RouterProvider } from 'react-router';
import { AppProviders } from './providers';
import { router } from '../routes/router';
import { GuiaDemo } from '../features/demo/GuiaDemo';
import { ES_DEMO } from '../shared/lib/demo';

function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
      {ES_DEMO && <GuiaDemo />}
    </AppProviders>
  );
}

export default App;

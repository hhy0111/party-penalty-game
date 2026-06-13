import { PropsWithChildren, ReactElement } from 'react';
import { render } from '@testing-library/react-native';
import { GameProvider } from '@/store/gameStore';

function Providers({ children }: PropsWithChildren) {
  return <GameProvider>{children}</GameProvider>;
}

export function renderWithProviders(ui: ReactElement) {
  return render(ui, { wrapper: Providers });
}

import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the app', () => {
  render(<App />);
  // Basic test to ensure app renders without crashing
  expect(document.querySelector('.main-layout')).toBeInTheDocument();
});


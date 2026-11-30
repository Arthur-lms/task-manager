import { render, screen, fireEvent } from '@testing-library/react';
import { vi, type Mock } from 'vitest';
import '@testing-library/jest-dom';
import Profile from '../Profile';
import * as authHook from '../../hooks/useAuth';

// mock useAuth to control user and updateProfile behavior
vi.mock('../../hooks/useAuth');
const mockedUseAuth = authHook.useAuth as unknown as Mock;

// mock toast to avoid real notifications
vi.mock('react-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Profile page', () => {
  const user = {
    id: '1',
    name: 'Alice',
    email: 'alice@example.com',
    createdAt: new Date().toISOString(),
  };
  const updateProfile = vi.fn();

  beforeEach(() => {
    mockedUseAuth.mockReturnValue({ user, updateProfile });
  });

  it('renders user information and form', () => {
    render(<Profile />);

    expect(screen.getByText('Meu Perfil')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByLabelText('Nome')).toBeInTheDocument();
    expect(screen.getByLabelText('Nova senha')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirmar senha')).toBeInTheDocument();
  });

  it('shows validation error when passwords do not match', async () => {
    render(<Profile />);

    fireEvent.change(screen.getByLabelText('Nova senha'), {
      target: { value: '123456' },
    });
    fireEvent.change(screen.getByLabelText('Confirmar senha'), {
      target: { value: 'abcdef' },
    });
    fireEvent.click(screen.getByText('Salvar'));

    expect(await screen.findByText('Senhas não coincidem')).toBeInTheDocument();
    expect(updateProfile).not.toHaveBeenCalled();
  });

  it('submits valid data', async () => {
    render(<Profile />);

    fireEvent.change(screen.getByLabelText('Nome'), {
      target: { value: 'Alice Updated' },
    });
    fireEvent.change(screen.getByLabelText('Nova senha'), {
      target: { value: 'newpass' },
    });
    fireEvent.change(screen.getByLabelText('Confirmar senha'), {
      target: { value: 'newpass' },
    });
    fireEvent.click(screen.getByText('Salvar'));

    expect(updateProfile).toHaveBeenCalledWith({
      name: 'Alice Updated',
      password: 'newpass',
    });
  });
});

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import '@testing-library/jest-dom';
import TaskForm from '../TaskForm';

describe('TaskForm', () => {
  it('should show validation error when title is empty', async () => {
    const handleSubmit = vi.fn();
    const handleCancel = vi.fn();

    render(<TaskForm onSubmit={handleSubmit} onCancel={handleCancel} />);

    fireEvent.click(screen.getByText('Criar'));

    expect(await screen.findByText('Título é obrigatório')).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it('envia dueDate null quando nenhuma data é escolhida', async () => {
    const handleSubmit = vi.fn();
    render(<TaskForm onSubmit={handleSubmit} onCancel={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('Digite o título da tarefa'), {
      target: { value: 'Estudar' },
    });
    fireEvent.click(screen.getByText('Criar'));

    await waitFor(() => expect(handleSubmit).toHaveBeenCalled());
    expect(handleSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Estudar', dueDate: null }),
    );
  });
});

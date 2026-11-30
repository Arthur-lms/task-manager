import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import TaskFilters from '../TaskFilters';

describe('TaskFilters', () => {
  it('calls onFilterChange when status is changed', () => {
    const handle = vi.fn();
    render(<TaskFilters filters={{}} onFilterChange={handle} />);

    fireEvent.change(screen.getByLabelText('Status'), {
      target: { value: 'DONE' },
    });

    expect(handle).toHaveBeenCalledWith({ status: 'DONE' });
  });
});

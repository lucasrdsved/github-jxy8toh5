import { render, screen, act } from '@testing-library/react';
import { WorkoutExecution } from './WorkoutExecution';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';

// Mock UI components
vi.mock('@/components/ui/card', () => ({
  Card: ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={className}>{children}</div>,
}));
vi.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => <button onClick={onClick}>{children}</button>,
}));
vi.mock('@/components/ui/progress', () => ({
  Progress: () => <div>Progress</div>,
}));
vi.mock('lucide-react', () => ({
  Check: () => <span>Check</span>,
  Play: () => <span>Play</span>,
  Pause: () => <span>Pause</span>,
  SkipForward: () => <span>Skip</span>,
  X: () => <span>X</span>,
}));
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
  },
}));

const mockWorkout = {
  id: '1',
  title: 'Test Workout',
  exercises: [
    {
      id: 'ex1',
      name: 'Exercise 1',
      sets: 2, // 2 sets to trigger rest
      reps: '10',
      rest_time: 5, // 5 seconds rest
      notes: 'Note 1',
    },
  ],
};

describe('WorkoutExecution Timer Logic', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts rest timer and completes it correctly', () => {
    render(
      <WorkoutExecution
        workout={mockWorkout}
        onComplete={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    // Initial state: Exercise view
    expect(screen.getByText('Exercise 1')).toBeInTheDocument();

    // Complete the set to start rest
    const completeButton = screen.getByText('Concluir Série');
    act(() => {
      completeButton.click();
    });

    // Should be in rest mode now
    expect(screen.getByText('Descanso')).toBeInTheDocument();
    expect(screen.getByText('0:05')).toBeInTheDocument();

    // Advance timer by 2 seconds
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    // Check if time updated.
    expect(screen.getByText('0:03')).toBeInTheDocument();

    // Advance to completion (remaining 3 seconds + buffer)
    act(() => {
      vi.advanceTimersByTime(4000);
    });

    // Should have finished rest and returned to exercise view (Set 2)
    expect(screen.queryByText('Descanso')).not.toBeInTheDocument();
    expect(screen.getByText('Exercise 1')).toBeInTheDocument();
  });
});

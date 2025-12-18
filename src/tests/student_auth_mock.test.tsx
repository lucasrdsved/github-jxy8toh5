import { render, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import StudentDashboardComplete from '../pages/StudentDashboardComplete';
import { BrowserRouter } from 'react-router-dom';
import React from 'react';

// Mock Supabase
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          order: vi.fn(() => ({
             limit: vi.fn(() => ({
                 data: [], error: null
             })),
             data: [], error: null
          })),
          single: vi.fn(() => ({
             data: null, error: null
          })),
          data: [], error: null
        })),
      })),
    })),
  },
}));

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock Toast
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('StudentDashboardComplete Auth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('redirects to auth if no user and no mockUser', async () => {
    const { supabase } = await import('@/integrations/supabase/client');
    (supabase.auth.getUser as any).mockResolvedValue({ data: { user: null } });

    render(
      <BrowserRouter>
        <StudentDashboardComplete />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/auth');
    });
  });

  it('respects mockUser session and stays on dashboard', async () => {
    // Setup mockUser
    const mockUser = {
      type: 'student',
      email: 'student@teste.com',
      name: 'Student Teste'
    };
    localStorage.setItem('mockUser', JSON.stringify(mockUser));

    // Supabase returns null user
    const { supabase } = await import('@/integrations/supabase/client');
    (supabase.auth.getUser as any).mockResolvedValue({ data: { user: null } });

    render(
      <BrowserRouter>
        <StudentDashboardComplete />
      </BrowserRouter>
    );

    // Expectation: Should NOT navigate to /auth
    await new Promise(r => setTimeout(r, 100));

    expect(mockNavigate).not.toHaveBeenCalledWith('/auth');
  });
});

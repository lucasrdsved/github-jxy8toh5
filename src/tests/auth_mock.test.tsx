import { render, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import PersonalDashboardComplete from '../pages/PersonalDashboardComplete';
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
             data: [], error: null
          })),
          data: [], error: null
        })),
         in: vi.fn(() => ({
             data: [], error: null
         }))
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

describe('PersonalDashboardComplete Auth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('redirects to auth if no user and no mockUser', async () => {
    const { supabase } = await import('@/integrations/supabase/client');
    (supabase.auth.getUser as any).mockResolvedValue({ data: { user: null } });

    render(
      <BrowserRouter>
        <PersonalDashboardComplete />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/auth');
    });
  });

  it('respects mockUser session and stays on dashboard', async () => {
    // Setup mockUser
    const mockUser = {
      type: 'personal',
      email: 'personal@teste.com',
      name: 'Personal Teste'
    };
    localStorage.setItem('mockUser', JSON.stringify(mockUser));

    // Supabase returns null user
    const { supabase } = await import('@/integrations/supabase/client');
    (supabase.auth.getUser as any).mockResolvedValue({ data: { user: null } });

    render(
      <BrowserRouter>
        <PersonalDashboardComplete />
      </BrowserRouter>
    );

    // Expectation: Should NOT navigate to /auth because we are "mock logged in"
    // Since we are reproducing the bug, we assert that the correct behavior is not happening yet,
    // or we assert the desired behavior and expect the test to fail.
    // I will assert the desired behavior (not navigating to /auth).

    // Using a timeout to ensure useEffect has chance to run
    await new Promise(r => setTimeout(r, 100));

    expect(mockNavigate).not.toHaveBeenCalledWith('/auth');
  });
});

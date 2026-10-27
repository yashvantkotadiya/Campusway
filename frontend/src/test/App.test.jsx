import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import App from '../App';

// Mock fetch for clean testing
global.fetch = vi.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ success: true, data: [] })
  })
);

describe('Campusway Frontend Core Tests', () => {
  it('renders the main brand navbar with title and links', () => {
    render(<App />);
    const brandTitles = screen.getAllByText(/Campus/i);
    expect(brandTitles.length).toBeGreaterThan(0);
    expect(screen.getByText(/Explore Jobs/i)).toBeInTheDocument();
  });

  it('renders the public hero headline and call-to-action search', () => {
    render(<App />);
    expect(screen.getByText(/Bridge the gap between/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Job title, skills/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Find Openings/i })).toBeInTheDocument();
  });

  it('renders viva evaluator quick demo pass on public homepage', () => {
    render(<App />);
    expect(screen.getByText(/College Major Project Evaluator Pass:/i)).toBeInTheDocument();
    expect(screen.getByText(/Student Demo/i)).toBeInTheDocument();
    expect(screen.getByText(/Recruiter Demo/i)).toBeInTheDocument();
    expect(screen.getByText(/Admin Demo/i)).toBeInTheDocument();
  });
});

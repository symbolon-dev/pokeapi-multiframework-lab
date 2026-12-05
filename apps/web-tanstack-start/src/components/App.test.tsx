import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';

afterEach(cleanup);

describe('app component', () => {
    it('renders the introduction and all feature cards', () => {
        render(<App />);

        expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('TANSTACK');
        expect(screen.getByRole('link', { name: 'Documentation' }).getAttribute('href')).toBe('https://tanstack.com/start');
        expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6);
    });
});

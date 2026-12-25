import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from './App';
import api from './services/api';

vi.mock('./services/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}));

describe('App', () => {
  beforeEach(() => {
    vi.mocked(api.get).mockReset();
    vi.mocked(api.post).mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the two headers and the menu of the home header', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });

    render(<App />);

    const [home, projects] = screen.getAllByRole('banner');

    expect(within(home).getByRole('heading')).toHaveTextContent('Homepage');
    expect(
      within(home)
        .getAllByRole('listitem')
        .map(item => item.textContent),
    ).toEqual(['Menu 1', 'Menu 2', 'Menu 3']);
    expect(within(projects).getByRole('heading')).toHaveTextContent('Projects');
    expect(within(projects).queryByRole('listitem')).toBeNull();

    await vi.waitFor(() => expect(api.get).toHaveBeenCalledTimes(1));
  });

  it('lists the projects returned by the API when it opens', async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: [
        { id: '1', title: 'Projeto A' },
        { id: '2', title: 'Projeto B' },
      ],
    });

    render(<App />);

    expect(await screen.findByText('Projeto A')).toBeInTheDocument();
    expect(screen.getByText('Projeto B')).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(api.get).toHaveBeenCalledWith('/projects');
  });

  it('creates a project on the API and adds it to the end of the list', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1600000000000);
    vi.mocked(api.get).mockResolvedValue({
      data: [{ id: '1', title: 'Projeto A' }],
    });
    vi.mocked(api.post).mockResolvedValue({
      data: { id: '2', title: 'Project 1600000000000' },
    });

    render(<App />);
    await screen.findByText('Projeto A');

    fireEvent.click(screen.getByRole('button', { name: 'Adicionar Projeto' }));

    expect(
      await screen.findByText('Project 1600000000000'),
    ).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post).toHaveBeenCalledWith('/projects', {
      title: 'Project 1600000000000',
      owner: 'Guilherme Peixoto',
    });

    const list = screen.getByText('Projeto A').closest('ul');

    expect(
      within(list)
        .getAllByRole('listitem')
        .map(item => item.textContent),
    ).toEqual(['Projeto A', 'Project 1600000000000']);
  });

  it('shows the title that the API saved, not the one that was sent', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    vi.mocked(api.post).mockResolvedValue({
      data: { id: '9', title: 'Título salvo pelo servidor' },
    });

    render(<App />);
    await vi.waitFor(() => expect(api.get).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole('button', { name: 'Adicionar Projeto' }));

    expect(
      await screen.findByText('Título salvo pelo servidor'),
    ).toBeInTheDocument();
  });

  it('applies the page styles from App.css', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });

    render(<App />);
    await vi.waitFor(() => expect(api.get).toHaveBeenCalledTimes(1));

    const body = getComputedStyle(document.body);

    expect(body.backgroundColor).toBe('rgb(245, 245, 245)');
    expect(body.color).toBe('rgb(51, 51, 51)');
  });
});

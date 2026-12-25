import React from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../../App';
import api from '../../services/api';

vi.mock('../../services/api', () => ({
  default: { get: vi.fn() },
}));

const apiGet = vi.mocked(api.get);

const STORAGE_KEY = '@GithubExplorer:repositories';

const react = {
  full_name: 'facebook/react',
  description: 'The library for web and native user interfaces.',
  owner: { login: 'facebook', avatar_url: 'https://example.com/facebook.png' },
};

const vite = {
  full_name: 'vitejs/vite',
  description: 'Next generation frontend tooling.',
  owner: { login: 'vitejs', avatar_url: 'https://example.com/vitejs.png' },
};

const search = (text: string): void => {
  fireEvent.change(
    screen.getByPlaceholderText('Digite o nome do repositório'),
    {
      target: { value: text },
    },
  );
  fireEvent.click(screen.getByRole('button', { name: 'Pesquisar' }));
};

const storedRepositories = (): unknown =>
  JSON.parse(localStorage.getItem(STORAGE_KEY) as string);

describe('Dashboard', () => {
  beforeEach(() => {
    apiGet.mockReset();
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('opens with the title, the search form and an empty list', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Explore repositórios no Github.' }),
    ).toBeInTheDocument();
    expect(screen.getByAltText('Github Explorer')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Digite o nome do repositório'),
    ).toHaveValue('');
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('asks for the author/name and does not call the API when the search is empty', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Pesquisar' }));

    expect(
      screen.getByText('Digite o autor/nome do repositório.'),
    ).toBeInTheDocument();
    expect(apiGet).not.toHaveBeenCalled();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('adds the repository found on GitHub to the list and clears the field', async () => {
    apiGet.mockResolvedValue({ data: react });

    render(<App />);
    search('facebook/react');

    const link = await screen.findByRole('link');

    expect(apiGet).toHaveBeenCalledTimes(1);
    expect(apiGet).toHaveBeenCalledWith('/repos/facebook/react');
    expect(link).toHaveAttribute('href', '/repository/facebook/react');
    expect(within(link).getByText('facebook/react')).toBeInTheDocument();
    expect(
      within(link).getByText('The library for web and native user interfaces.'),
    ).toBeInTheDocument();
    expect(within(link).getByAltText('facebook')).toHaveAttribute(
      'src',
      'https://example.com/facebook.png',
    );
    expect(
      screen.getByPlaceholderText('Digite o nome do repositório'),
    ).toHaveValue('');
  });

  it('shows an error and keeps the list when GitHub does not find the repository', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([react]));
    apiGet.mockRejectedValue(new Error('Request failed with status code 404'));

    render(<App />);
    search('nao/existe');

    expect(
      await screen.findByText('Erro na busca por esse repositório.'),
    ).toBeInTheDocument();
    expect(apiGet).toHaveBeenCalledWith('/repos/nao/existe');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(
      screen.getByPlaceholderText('Digite o nome do repositório'),
    ).toHaveValue('nao/existe');
  });

  it('removes the error message after a successful search', async () => {
    apiGet.mockResolvedValue({ data: react });

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Pesquisar' }));
    expect(
      screen.getByText('Digite o autor/nome do repositório.'),
    ).toBeInTheDocument();

    search('facebook/react');
    await screen.findByRole('link');

    expect(
      screen.queryByText('Digite o autor/nome do repositório.'),
    ).toBeNull();
  });

  it('saves the list in the browser storage', async () => {
    apiGet.mockResolvedValue({ data: react });

    render(<App />);

    await waitFor(() => expect(storedRepositories()).toEqual([]));

    search('facebook/react');
    await screen.findByRole('link');

    await waitFor(() => expect(storedRepositories()).toEqual([react]));
  });

  it('opens with the repositories saved before', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([react, vite]));

    render(<App />);

    expect(
      screen.getAllByRole('link').map(link => link.getAttribute('href')),
    ).toEqual(['/repository/facebook/react', '/repository/vitejs/vite']);
    expect(apiGet).not.toHaveBeenCalled();
  });

  it('puts a new repository after the saved ones and saves both', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([react]));
    apiGet.mockResolvedValue({ data: vite });

    render(<App />);
    search('vitejs/vite');

    await waitFor(() => expect(screen.getAllByRole('link')).toHaveLength(2));

    expect(
      screen.getAllByRole('link').map(link => link.getAttribute('href')),
    ).toEqual(['/repository/facebook/react', '/repository/vitejs/vite']);
    await waitFor(() => expect(storedRepositories()).toEqual([react, vite]));
  });

  it('opens the repository page when a repository of the list is clicked', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([react]));
    apiGet.mockImplementation(async (url: string) => ({
      data: url.endsWith('/issues') ? [] : react,
    }));

    render(<App />);
    fireEvent.click(screen.getByRole('link'));

    expect(
      await screen.findByRole('link', { name: 'Voltar' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/repository/facebook/react');
    expect(apiGet).toHaveBeenCalledWith('/repos/facebook/react');
  });
});

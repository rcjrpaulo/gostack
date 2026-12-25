import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import App from '../../App';
import api from '../../services/api';

vi.mock('../../services/api', () => ({
  default: { get: vi.fn() },
}));

const apiGet = vi.mocked(api.get);

const repository = {
  full_name: 'facebook/react',
  description: 'The library for web and native user interfaces.',
  owner: { login: 'facebook', avatar_url: 'https://example.com/facebook.png' },
  stargazers_count: 230000,
  forks_count: 47000,
  open_issues_count: 812,
};

const issues = [
  {
    id: 1,
    title: 'Bug: efeito roda duas vezes',
    html_url: 'https://github.com/facebook/react/issues/1',
    user: { login: 'maria' },
  },
  {
    id: 2,
    title: 'Dúvida sobre hooks',
    html_url: 'https://github.com/facebook/react/issues/2',
    user: { login: 'joao' },
  },
];

const answerWith = (repo: unknown, list: unknown): void => {
  apiGet.mockImplementation(async (url: string) => ({
    data: url.endsWith('/issues') ? list : repo,
  }));
};

describe('Repository', () => {
  beforeEach(() => {
    apiGet.mockReset();
    localStorage.clear();
    window.history.pushState({}, '', '/repository/facebook/react');
  });

  it('asks GitHub for the repository and its issues using the author/name of the address', async () => {
    answerWith(repository, issues);

    render(<App />);
    await screen.findByText('facebook/react');

    expect(apiGet).toHaveBeenCalledTimes(2);
    expect(apiGet).toHaveBeenCalledWith('/repos/facebook/react');
    expect(apiGet).toHaveBeenCalledWith('/repos/facebook/react/issues');
  });

  it('shows the repository data and its numbers', async () => {
    answerWith(repository, issues);

    render(<App />);

    expect(await screen.findByText('facebook/react')).toBeInTheDocument();
    expect(
      screen.getByText('The library for web and native user interfaces.'),
    ).toBeInTheDocument();
    expect(screen.getByAltText('facebook')).toHaveAttribute(
      'src',
      'https://example.com/facebook.png',
    );

    const numbers = screen
      .getAllByRole('listitem')
      .map(item => item.textContent);

    expect(numbers).toEqual(['230000Stars', '47000Forks', '812Issues abertas']);
  });

  it('lists the issues with a link that opens GitHub in a new tab', async () => {
    answerWith(repository, issues);

    render(<App />);

    const first = (
      await screen.findByText('Bug: efeito roda duas vezes')
    ).closest('a') as HTMLAnchorElement;
    const second = screen
      .getByText('Dúvida sobre hooks')
      .closest('a') as HTMLAnchorElement;

    expect(first).toHaveAttribute(
      'href',
      'https://github.com/facebook/react/issues/1',
    );
    expect(first).toHaveAttribute('target', '_blank');
    expect(within(first).getByText('maria')).toBeInTheDocument();
    expect(second).toHaveAttribute(
      'href',
      'https://github.com/facebook/react/issues/2',
    );
    expect(within(second).getByText('joao')).toBeInTheDocument();
  });

  it('shows the page without data while GitHub has not answered', () => {
    apiGet.mockReturnValue(new Promise(() => undefined));

    render(<App />);

    expect(screen.getByAltText('Github Explorer')).toBeInTheDocument();
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent),
    ).toEqual(['Stars', 'Forks', 'Issues abertas']);
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('goes back to the search page with the Voltar link', async () => {
    answerWith(repository, issues);

    render(<App />);
    await screen.findByText('facebook/react');

    const back = screen.getByRole('link', { name: 'Voltar' });

    expect(back).toHaveAttribute('href', '/');

    fireEvent.click(back);

    expect(
      await screen.findByRole('heading', {
        name: 'Explore repositórios no Github.',
      }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });
});

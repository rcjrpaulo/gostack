/**
 * @format
 */

import React from 'react';
import { act, render, screen, userEvent } from '@testing-library/react-native';

import App from '../src';
import api from '../src/services/api';

const projects = [
  { id: '1', title: 'Desafio React Native', owner: 'Diego Fernandes' },
  { id: '2', title: 'Front-end com ReactJS', owner: 'Diego Fernandes' },
];

describe('App', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(api, 'get').mockResolvedValue({ data: projects });
    jest.spyOn(api, 'post');
    jest.spyOn(Date, 'now').mockReturnValue(1600000000000);
  });

  afterEach(async () => {
    await act(() => jest.runOnlyPendingTimers());
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('uses the local API on port 3333', () => {
    expect(api.defaults.baseURL).toBe('http://localhost:3333');
  });

  it('lists the projects returned by the API when the app opens', async () => {
    await render(<App />);

    expect(await screen.findByText('Desafio React Native')).toBeOnTheScreen();
    expect(screen.getByText('Front-end com ReactJS')).toBeOnTheScreen();
    expect(api.get).toHaveBeenCalledTimes(1);
    expect(api.get).toHaveBeenCalledWith('/projects');
  });

  it('shows only the add button when the API has no projects', async () => {
    api.get.mockResolvedValue({ data: [] });

    await render(<App />);

    expect(api.get).toHaveBeenCalledWith('/projects');
    expect(screen.getByText('Adicionar opacidade')).toBeOnTheScreen();
    expect(screen.queryByText('Desafio React Native')).not.toBeOnTheScreen();
  });

  it('creates a project in the API and adds it to the end of the list', async () => {
    api.post.mockResolvedValue({
      data: {
        id: '3',
        title: 'Novo Project 1600000000000',
        owner: 'Guilherme Peixoto',
      },
    });

    const user = userEvent.setup();
    await render(<App />);
    await screen.findByText('Desafio React Native');

    await user.press(screen.getByText('Adicionar opacidade'));

    expect(api.post).toHaveBeenCalledWith('/projects', {
      title: 'Novo Project 1600000000000',
      owner: 'Guilherme Peixoto',
    });

    const added = await screen.findByText('Novo Project 1600000000000');
    const titles = screen.getAllByText(/./).map(node => node.props.children);

    expect(added).toBeOnTheScreen();
    expect(titles).toEqual([
      'Desafio React Native',
      'Front-end com ReactJS',
      'Novo Project 1600000000000',
      'Adicionar opacidade',
    ]);
  });

  it('keeps every project when two are added before the API answers', async () => {
    const answers = [];
    api.post.mockImplementation(
      () => new Promise(resolve => answers.push(resolve)),
    );

    const user = userEvent.setup();
    await render(<App />);
    await screen.findByText('Desafio React Native');

    await user.press(screen.getByText('Adicionar opacidade'));
    await user.press(screen.getByText('Adicionar opacidade'));

    answers[0]({ data: { id: '3', title: 'Projeto A' } });
    answers[1]({ data: { id: '4', title: 'Projeto B' } });

    expect(await screen.findByText('Projeto B')).toBeOnTheScreen();
    expect(screen.getByText('Projeto A')).toBeOnTheScreen();
    expect(screen.getByText('Desafio React Native')).toBeOnTheScreen();
  });
});

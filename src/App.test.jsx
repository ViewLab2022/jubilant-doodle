import { afterEach, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import App from './App';

const interactionsScript = readFileSync('public/js/main.js', 'utf8');

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.removeItem('theme');
});

test('renders portfolio navigation', () => {
  render(<App />);
  expect(screen.getByRole('navigation', { name: '주요 메뉴' })).toBeDefined();
  expect(screen.getByRole('heading', { name: /안녕하세요/i })).toBeDefined();
});

test('shows nearby validation errors for empty fields and invalid email', () => {
  render(<App />);
  window.eval(interactionsScript);

  const form = document.querySelector('.contact-form');
  fireEvent.submit(form);

  expect(screen.getByText('이름을 입력해주세요.')).toBeDefined();
  expect(screen.getByText('이메일을 입력해주세요.')).toBeDefined();
  expect(screen.getByText('메시지를 입력해주세요.')).toBeDefined();

  fireEvent.change(screen.getByLabelText('이름'), { target: { value: 'Alex' } });
  fireEvent.change(screen.getByLabelText('이메일'), { target: { value: 'not-an-email' } });
  fireEvent.change(screen.getByLabelText('메시지'), { target: { value: '안녕하세요.' } });
  fireEvent.submit(form);

  expect(screen.getByText('올바른 이메일 주소를 입력해주세요.')).toBeDefined();
  expect(screen.getByLabelText('이메일').getAttribute('aria-invalid')).toBe('true');
});

test('does not claim to send when Formspree is not configured', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);
  document.querySelector('.contact-form').dataset.formspreeEndpoint = '';
  window.eval(interactionsScript);

  fireEvent.change(screen.getByLabelText('이름'), { target: { value: 'Alex' } });
  fireEvent.change(screen.getByLabelText('이메일'), { target: { value: 'alex@example.com' } });
  fireEvent.change(screen.getByLabelText('메시지'), { target: { value: '안녕하세요.' } });
  fireEvent.submit(document.querySelector('.contact-form'));

  expect(await screen.findByText(/Formspree 엔드포인트를 설정해주세요/)).toBeDefined();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('sends valid inquiries through Formspree and shows success', async () => {
  const fetchMock = vi.fn((url) => {
    if (String(url).startsWith('https://api.github.com/')) {
      return Promise.resolve({ ok: true, json: async () => [] });
    }
    return Promise.resolve({ ok: true, status: 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
  render(<App />);
  window.eval(interactionsScript);
  const form = document.querySelector('.contact-form');
  form.dataset.formspreeEndpoint = 'https://formspree.io/f/test123';

  fireEvent.change(screen.getByLabelText('이름'), { target: { value: 'Alex' } });
  fireEvent.change(screen.getByLabelText('이메일'), { target: { value: 'alex@example.com' } });
  fireEvent.change(screen.getByLabelText('메시지'), { target: { value: '안녕하세요.' } });
  fireEvent.submit(form);

  expect(await screen.findByText('문의가 전송되었습니다. 연락드리겠습니다.')).toBeDefined();
  const [, requestOptions] = fetchMock.mock.calls.find(([url]) => String(url).startsWith('https://formspree.io/'));
  expect(requestOptions.method).toBe('POST');
  expect(requestOptions.body.get('email')).toBe('alex@example.com');
  expect(screen.getByLabelText('이름').value).toBe('');
});

test('theme toggle updates the page and persists across initialization', () => {
  localStorage.setItem('theme', 'dark');
  render(<App />);
  window.eval(interactionsScript);
  const initialTheme = document.documentElement.getAttribute('data-theme');
  expect(initialTheme).toBe('dark');

  fireEvent.click(screen.getByRole('button', { name: /다크 모드|라이트 모드/ }));
  const selectedTheme = 'light';
  expect(document.documentElement.getAttribute('data-theme')).toBe(selectedTheme);
  expect(localStorage.getItem('theme')).toBe(selectedTheme);
});

test('shows loading and renders GitHub repositories on success', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [
      {
        id: 1,
        name: 'english-project',
        description: 'English project',
        html_url: 'https://github.com/ViewLab2022/english-project',
        language: 'JavaScript',
        topics: ['lang:en'],
        stargazers_count: 2,
        fork: false,
      },
      {
        id: 2,
        name: 'chinese-project',
        description: 'Chinese project',
        html_url: 'https://github.com/ViewLab2022/chinese-project',
        language: 'JavaScript',
        topics: ['lang:zh'],
        stargazers_count: 1,
        fork: false,
      },
      {
        id: 3,
        name: 'untagged-project',
        description: 'No language topic',
        html_url: 'https://github.com/ViewLab2022/untagged-project',
        language: 'JavaScript',
        topics: [],
        stargazers_count: 0,
        fork: false,
      },
    ],
  }));
  render(<App />);
  window.eval(interactionsScript);

  expect(screen.getByText('로딩 중...')).toBeDefined();
  await waitFor(() => expect(screen.getByRole('heading', { name: 'english-project' })).toBeDefined());
  expect(document.querySelectorAll('.project-card')).toHaveLength(3);

  fireEvent.click(screen.getByRole('button', { name: '中文' }));
  expect(screen.getByRole('heading', { name: 'chinese-project' })).toBeDefined();
  expect(document.querySelectorAll('.project-card')).toHaveLength(1);
  expect(screen.getByRole('button', { name: '中文' }).getAttribute('aria-pressed')).toBe('true');

  fireEvent.click(screen.getByRole('button', { name: 'English' }));
  expect(screen.getByRole('heading', { name: 'english-project' })).toBeDefined();
  expect(document.querySelectorAll('.project-card')).toHaveLength(1);

  fireEvent.click(screen.getByRole('button', { name: '전체' }));
  expect(document.querySelectorAll('.project-card')).toHaveLength(3);
});

test('shows API error and retries into the empty state', async () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockRejectedValueOnce(new Error('Network unavailable'))
    .mockResolvedValueOnce({ ok: true, json: async () => [] }));
  render(<App />);
  window.eval(interactionsScript);

  await waitFor(() => expect(screen.getByText('프로젝트를 불러올 수 없습니다.')).toBeDefined());
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  await waitFor(() => expect(screen.getByText('표시할 프로젝트가 없습니다.')).toBeDefined());
});

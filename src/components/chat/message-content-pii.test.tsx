import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import type { PiiRange } from '@/lib/pii';
import { MessageContent } from './message-content';

describe('MessageContent PII blurring', () => {
  it('renders plain text when no ranges', () => {
    render(<MessageContent content="Hello world" ranges={[]} />);
    expect(screen.getByText('Hello world')).toBeInTheDocument();
    expect(screen.queryAllByTestId('pii-spoiler')).toHaveLength(0);
  });

  it('renders plain text when plain=true', () => {
    render(
      <MessageContent
        content="Secret: test@example.com"
        ranges={[{ start: 8, end: 24, type: 'email' }]}
        plain
      />
    );
    expect(screen.getByText('Secret: test@example.com')).toBeInTheDocument();
    expect(screen.queryAllByTestId('pii-spoiler')).toHaveLength(0);
  });

  it('blurs email under spoiler when ranges contain email span', async () => {
    const content = 'Contact me at alice@company.co for help';
    const email = 'alice@company.co';
    const ranges = [
      { start: content.indexOf(email), end: content.indexOf(email) + email.length, type: 'email' as const },
    ];
    render(<MessageContent content={content} ranges={ranges} />);

    expect(screen.getByText((t) => t.includes('Contact me at'))).toBeInTheDocument();
    expect(screen.getByText((t) => t.includes('for help'))).toBeInTheDocument();

    const spoilers = screen.getAllByTestId('pii-spoiler');
    expect(spoilers).toHaveLength(1);
    expect(spoilers[0]).toHaveTextContent(email);
    fireEvent.mouseDown(spoilers[0]);
    fireEvent.mouseUp(spoilers[0]);
    await waitFor(() => {
      expect(spoilers[0]).toHaveTextContent(email);
    });
  });

  it('blurs email and phone under separate spoilers', async () => {
    const content = 'Email: bob@mail.ru and phone +79991234567';
    const email = 'bob@mail.ru';
    const phone = '+79991234567';
    const ranges: Array<{ start: number; end: number; type?: string }> = [
      { start: content.indexOf(email), end: content.indexOf(email) + email.length, type: 'email' },
      { start: content.indexOf(phone), end: content.indexOf(phone) + phone.length, type: 'phone' },
    ];
    render(<MessageContent content={content} ranges={ranges} />);

    expect(screen.getByText((t) => t.includes('Email:'))).toBeInTheDocument();
    expect(screen.getByText((t) => t.includes('and phone'))).toBeInTheDocument();

    const spoilers = screen.getAllByTestId('pii-spoiler');
    expect(spoilers).toHaveLength(2);
    fireEvent.mouseDown(spoilers[0]);
    fireEvent.mouseUp(spoilers[0]);
    await waitFor(() => expect(spoilers[0]).toHaveTextContent(email));
    fireEvent.mouseDown(spoilers[1]);
    fireEvent.mouseUp(spoilers[1]);
    await waitFor(() => expect(spoilers[1]).toHaveTextContent(phone));
  });

  it('message with email, phone and other PII gets each part blurred under spoilers', async () => {
    const content = 'Name: John Doe. Email: jane@test.com. Phone: 8-800-555-35-35.';
    const name = 'John Doe';
    const email = 'jane@test.com';
    const phone = '8-800-555-35-35';
    const ranges: PiiRange[] = [
      { start: content.indexOf(name), end: content.indexOf(name) + name.length, type: 'name' },
      { start: content.indexOf(email), end: content.indexOf(email) + email.length, type: 'email' },
      { start: content.indexOf(phone), end: content.indexOf(phone) + phone.length, type: 'phone' },
    ];
    render(<MessageContent content={content} ranges={ranges} />);

    const spoilers = screen.getAllByTestId('pii-spoiler');
    expect(spoilers).toHaveLength(3);
    fireEvent.mouseDown(spoilers[0]);
    fireEvent.mouseUp(spoilers[0]);
    await waitFor(() => expect(spoilers[0]).toHaveTextContent(name));
    fireEvent.mouseDown(spoilers[1]);
    fireEvent.mouseUp(spoilers[1]);
    await waitFor(() => expect(spoilers[1]).toHaveTextContent(email));
    fireEvent.mouseDown(spoilers[2]);
    fireEvent.mouseUp(spoilers[2]);
    await waitFor(() => expect(spoilers[2]).toHaveTextContent(phone));
  });
});

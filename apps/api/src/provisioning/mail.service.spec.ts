import { MailService } from './mail.service';

const msg = { to: 'a@b.in', subject: 's', text: 't', html: '<p>t</p>' };

describe('MailService', () => {
  const mail = new MailService();

  it('does nothing until both RESEND_API_KEY and MAIL_FROM are set', async () => {
    const fetchImpl = jest.fn();
    expect(mail.configured({ RESEND_API_KEY: 'k' } as NodeJS.ProcessEnv)).toBe(false);
    expect(await mail.send(msg, {} as NodeJS.ProcessEnv, fetchImpl as unknown as typeof fetch)).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('posts to Resend with the key in the header and reports success', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    const env = { RESEND_API_KEY: ' key ', MAIL_FROM: 'Nexus <hi@x.in>' } as NodeJS.ProcessEnv;
    expect(await mail.send(msg, env, fetchImpl as unknown as typeof fetch)).toBe(true);
    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.resend.com/emails');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer key');
    expect(JSON.parse(init.body as string)).toMatchObject({ from: 'Nexus <hi@x.in>', to: ['a@b.in'] });
  });

  it('never throws: a refusal or a network error is just false', async () => {
    const env = { RESEND_API_KEY: 'k', MAIL_FROM: 'a@b.in' } as NodeJS.ProcessEnv;
    expect(await mail.send(msg, env, jest.fn().mockResolvedValue({ ok: false, status: 422 }) as unknown as typeof fetch)).toBe(false);
    expect(await mail.send(msg, env, jest.fn().mockRejectedValue(new Error('down')) as unknown as typeof fetch)).toBe(false);
  });
});

// The one place the site takes zod from. By default zod tries `new Function` to speed up parsing; the
// Content-Security-Policy refuses it, and the browser reports a violation even though zod catches the error.
// Set here, so it is in force before any schema is built.
import { z } from 'zod';

z.config({ jitless: true });

export { z };

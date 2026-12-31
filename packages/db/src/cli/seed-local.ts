import { hashPassword } from "better-auth/crypto";

import { onConnection } from "../connect.ts";
import { LOCAL_DATABASE_URL } from "../local-database.ts";
import { seedTestAccount, TEST_ACCOUNT } from "../seed-test-account.ts";

const PASSWORD = "local-test-password";

// -----
// The address is fixed: this script takes no argument and reads no env var,
// so it cannot reach any database but the local one.
// -----
const passwordHash = await hashPassword(PASSWORD);
await onConnection(LOCAL_DATABASE_URL, (db) => seedTestAccount(db, passwordHash));
process.stdout.write(`local Account ready: ${TEST_ACCOUNT.email} / ${PASSWORD}\n`);

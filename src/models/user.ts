import * as z from 'zod';
import { query } from '@/infra/database';
import { hash } from '@/models/password';
import { ValidationError, NotFoundError } from '@/infra/errors';

export type UserInputValuesProps = {
  username: string;
  email: string;
  password: string;
};

type UpdateUserInputValuesProps = UserInputValuesProps & {
  id: string;
};

const UserRowSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string(),
  password: z.string(),
  created_at: z.date(),
  updated_at: z.date(),
});

type UserDTO = z.infer<typeof UserRowSchema>;

async function create(userInputValues: UserInputValuesProps) {
  await validateUniqueUsername(userInputValues.username);
  await validateUniqueEmail(userInputValues.email);
  await hashPasswordInObject(userInputValues);

  const newUser = await runInsertQuery(userInputValues);

  return newUser;

  async function runInsertQuery(userInputValues: UserInputValuesProps) {
    const results = await query({
      text: `
      INSERT INTO 
        users (username, email, password) 
      VALUES 
        ($1, $2, $3)
      RETURNING
        *
      `,
      values: [
        userInputValues.username,
        userInputValues.email,
        userInputValues.password,
      ],
    });
    return UserRowSchema.parse(results.rows[0]);
  }
}

async function update(username: string, userInputValues: UserInputValuesProps) {
  const currentUser = await findOneByUsername(username);

  if ('username' in userInputValues) {
    await validateHasUsername(userInputValues.username);
    await validateUniqueUsername(userInputValues.username);
  }

  if ('email' in userInputValues) {
    await validateHasEmail(userInputValues.email);
    await validateUniqueEmail(userInputValues.email);
  }

  if ('password' in userInputValues) {
    await validateHasPassword(userInputValues.password);
    await hashPasswordInObject(userInputValues);
  }

  const userWithNewValues = { ...currentUser, ...userInputValues };
  const updatedUser = await runUpdateQuery(userWithNewValues);

  return updatedUser;

  async function runUpdateQuery(userWithNewValues: UpdateUserInputValuesProps) {
    const results = await query<UserDTO>({
      text: `
        UPDATE
          users
        SET 
          username = $2,
          email = $3,
          password = $4,
          updated_at = timezone('utc', now())
        WHERE
          id = $1
        RETURNING
          *
      `,
      values: [
        userWithNewValues.id,
        userWithNewValues.username,
        userWithNewValues.email,
        userWithNewValues.password,
      ],
    });

    return UserRowSchema.parse(results.rows[0]);
  }
}

async function findOneByUsername(username: string) {
  const userFound = await runSelectQuery(username);

  return userFound;

  async function runSelectQuery(username: string) {
    const results = await query<UserDTO>({
      text: `
        SELECT
          *
        FROM
          users
        WHERE
          LOWER(username) = LOWER($1)
        LIMIT
          1
      ;`,
      values: [username],
    });

    if (results.rowCount === 0) {
      throw new NotFoundError({
        message: 'O username informado não foi encontrado no sistema.',
        action: 'Verifique se o username está digitado corretamente.',
      });
    }

    return UserRowSchema.parse(results.rows[0]);
  }
}

async function validateUniqueUsername(username: string) {
  const results = await query({
    text: `
        SELECT
          username
        FROM
          users
        WHERE
          LOWER(username) = LOWER($1)
        ;`,
    values: [username],
  });

  if (results.rowCount > 0) {
    throw new ValidationError({
      message: 'O username informado já está sendo utilizado.',
      action: 'Utilize outro username para realizar esta operação.',
    });
  }
}

async function validateUniqueEmail(email: string) {
  const results = await query({
    text: `
      SELECT 
        email
      FROM
        users
      WHERE
        LOWER(email) = LOWER($1)
      ;`,
    values: [email],
  });

  if (results.rowCount > 0) {
    throw new ValidationError({
      message: 'O email informado já está sendo utilizado.',
      action: 'Utilize outro email para realizar esta operação.',
    });
  }
}

async function validateHasUsername(username: string) {
  if (!username) {
    throw new ValidationError({
      message: 'O username precisa ser informado.',
      action: 'O username não pode ser vazio ou nulo. Tente novamente.',
    });
  }
}

async function validateHasEmail(email: string) {
  if (!email) {
    throw new ValidationError({
      message: 'O email precisa ser informado.',
      action: 'O email não pode ser vazio ou nulo. Tente novamente.',
    });
  }
}

async function validateHasPassword(password: string) {
  if (!password) {
    throw new ValidationError({
      message: 'A senha precisa ser informada.',
      action: 'A senha não pode ser vazia ou nula. Tente novamente.',
    });
  }
}

async function hashPasswordInObject(userInputValues: UserInputValuesProps) {
  const hashedPassword = await hash(userInputValues.password);
  userInputValues.password = hashedPassword;
}

export { create, findOneByUsername, update };

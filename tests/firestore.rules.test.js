import { before, beforeEach, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

const PROJECT_ID = 'demo-hazaq';
const RULES_PATH = fileURLToPath(new URL('../firestore.rules', import.meta.url));

let testEnv;

const users = {
  studentA: { uid: 'student-a', role: 'student' },
  studentB: { uid: 'student-b', role: 'student' },
  professorA: { uid: 'professor-a', role: 'professor', unit: 'Campos Elíseos' },
  professorB: { uid: 'professor-b', role: 'professor', unit: 'Jardim Primavera' },
  admin: { uid: 'admin-user', role: 'admin' },
};

async function seed(path, data) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), path), data);
  });
}

function signedIn(user) {
  return testEnv.authenticatedContext(user.uid).firestore();
}

before(async () => {
  const rules = await readFile(RULES_PATH, 'utf8');
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  for (const user of Object.values(users)) {
    await seed(`users/${user.uid}`, user);
  }

  await seed('students/student-a', {
    ownerUid: users.studentA.uid,
    displayNameOrNickname: 'Atleta A',
    unitName: 'Campos Elíseos',
    moderationStatus: 'aprovado',
    lgpdConsentAccepted: true,
    isMinor: false,
    storyBeforeAcademy: 'Texto de exemplo que não deve ser tratado como dado público ideal.',
  });
  await seed('students/student-b', {
    ownerUid: users.studentB.uid,
    displayNameOrNickname: 'Atleta B',
    unitName: 'Jardim Primavera',
    moderationStatus: 'aprovado',
    lgpdConsentAccepted: true,
    isMinor: false,
  });

  await seed('trialRequests/trial-a', {
    name: 'Pedido A',
    unit: 'Campos Elíseos',
    classType: 'Adulto',
    isMinor: false,
    contact: '21999990000',
    lgpdConsentAccepted: true,
    createdAt: new Date(),
  });
  await seed('trialRequests/trial-b', {
    name: 'Pedido B',
    unit: 'Jardim Primavera',
    classType: 'Adulto',
    isMinor: false,
    contact: '21999990001',
    lgpdConsentAccepted: true,
    createdAt: new Date(),
  });

  await seed('privacyRequests/privacy-a', {
    studentId: 'student-a',
    action: 'ocultar',
    contact: '21999990002',
    createdAt: new Date(),
  });
  await seed('privacyRequests/privacy-b', {
    studentId: 'student-b',
    action: 'excluir',
    contact: '21999990003',
    createdAt: new Date(),
  });
  await seed('privacyRequests/privacy-orphan', {
    studentId: 'student-inexistente',
    action: 'ocultar',
    contact: '21999990004',
    createdAt: new Date(),
  });

  await seed('athletePrivate/student-a', {
    ownerUid: users.studentA.uid,
    unitName: 'Campos Elíseos',
    contact: '21999990005',
    guardianName: 'Responsável de teste',
  });
});

after(async () => {
  await testEnv?.cleanup();
});

test('visitante não autenticado não lê pedidos de aula experimental', async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, 'trialRequests/trial-a')));
});

test('professor lê pedido da própria unidade', async () => {
  await assertSucceeds(getDoc(doc(signedIn(users.professorA), 'trialRequests/trial-a')));
});

test('professor não lê pedido de outra unidade', async () => {
  await assertFails(getDoc(doc(signedIn(users.professorA), 'trialRequests/trial-b')));
});

test('aluno não lê pedidos de aula experimental', async () => {
  await assertFails(getDoc(doc(signedIn(users.studentA), 'trialRequests/trial-a')));
});

test('administrador lê pedidos de qualquer unidade', async () => {
  await assertSucceeds(getDoc(doc(signedIn(users.admin), 'trialRequests/trial-b')));
});

test('professor lê solicitação LGPD de atleta da própria unidade', async () => {
  await assertSucceeds(getDoc(doc(signedIn(users.professorA), 'privacyRequests/privacy-a')));
});

test('professor não lê solicitação LGPD de atleta de outra unidade', async () => {
  await assertFails(getDoc(doc(signedIn(users.professorA), 'privacyRequests/privacy-b')));
});

test('professor não lê solicitação LGPD sem atleta correspondente', async () => {
  await assertFails(getDoc(doc(signedIn(users.professorA), 'privacyRequests/privacy-orphan')));
});

test('administrador lê solicitações LGPD de qualquer unidade, inclusive órfãs', async () => {
  await assertSucceeds(getDoc(doc(signedIn(users.admin), 'privacyRequests/privacy-orphan')));
});

test('dono lê os próprios dados privados', async () => {
  await assertSucceeds(getDoc(doc(signedIn(users.studentA), 'athletePrivate/student-a')));
});

test('outro aluno não lê dados privados alheios', async () => {
  await assertFails(getDoc(doc(signedIn(users.studentB), 'athletePrivate/student-a')));
});

test('visitante lê perfil aprovado com consentimento — registra o comportamento público atual', async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  const snapshot = await assertSucceeds(getDoc(doc(db, 'students/student-a')));
  assert.equal(snapshot.data().storyBeforeAcademy, 'Texto de exemplo que não deve ser tratado como dado público ideal.');
});

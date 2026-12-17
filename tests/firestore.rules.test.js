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
  updateDoc,
  serverTimestamp,
  writeBatch,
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

function completeStudent(overrides = {}) {
  return {
    ownerUid: users.studentA.uid,
    displayNameOrNickname: 'Atleta de teste',
    useAvatarInsteadOfPhoto: true,
    isMinor: false,
    unitName: 'Campos Elíseos',
    classGroup: 'Adulto',
    belt: 'Branca',
    stripes: 0,
    playStyle: '',
    competitions: [],
    courses: [],
    trainingStartDate: '2025-01',
    trainingDuration: '1 ano',
    initialGoal: 'Aprender',
    motivationToStart: 'Evoluir',
    storyBeforeAcademy: 'História autorizada.',
    mainChallenges: '',
    nextGoals: 'Continuar treinando',
    studentTestimonial: '',
    milestones: [],
    achievementsSummary: [],
    beforeAfterAuthorized: false,
    lgpdConsentAccepted: true,
    moderationStatus: 'aprovado',
    ...overrides,
  };
}

function publicProjection(source) {
  return {
    displayNameOrNickname: source.displayNameOrNickname,
    useAvatarInsteadOfPhoto: source.useAvatarInsteadOfPhoto,
    unitName: source.unitName,
    classGroup: source.classGroup,
    trainingDuration: source.trainingDuration,
    trainingStartDate: source.trainingStartDate,
    belt: source.belt,
    stripes: source.stripes,
    playStyle: source.playStyle,
    competitions: source.competitions,
    courses: source.courses,
    initialGoal: source.initialGoal,
    motivationToStart: source.motivationToStart,
    storyBeforeAcademy: source.storyBeforeAcademy,
    mainChallenges: source.mainChallenges,
    nextGoals: source.nextGoals,
    studentTestimonial: source.studentTestimonial,
    milestones: source.milestones,
    achievementsSummary: source.achievementsSummary,
  };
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

  // A projeção pública contém apenas os campos permitidos pela vitrine.
  await seed('studentsPublic/student-a', {
    displayNameOrNickname: 'Atleta A',
    useAvatarInsteadOfPhoto: true,
    unitName: 'Campos Elíseos',
    classGroup: 'Adulto',
    trainingDuration: '1 ano',
    trainingStartDate: '2025-01',
    belt: 'Branca',
    stripes: 0,
    playStyle: '',
    competitions: [],
    courses: [],
    initialGoal: 'Aprender',
    motivationToStart: 'Evoluir',
    storyBeforeAcademy: 'História autorizada para publicação.',
    mainChallenges: '',
    nextGoals: 'Continuar treinando',
    studentTestimonial: '',
    milestones: [],
    achievementsSummary: [],
  });
  await seed('studentsPublic/student-b', {
    displayNameOrNickname: 'Atleta B',
    useAvatarInsteadOfPhoto: true,
    unitName: 'Jardim Primavera',
    classGroup: 'Adulto',
    trainingDuration: '6 meses',
    trainingStartDate: '2026-01',
    belt: 'Branca',
    stripes: 0,
    playStyle: '',
    competitions: [],
    courses: [],
    initialGoal: 'Aprender',
    motivationToStart: 'Evoluir',
    storyBeforeAcademy: '',
    mainChallenges: '',
    nextGoals: 'Continuar treinando',
    studentTestimonial: '',
    milestones: [],
    achievementsSummary: [],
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

test('visitante não lê o documento privado de students, mesmo aprovado', async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, 'students/student-a')));
});

test('visitante lê a projeção pública sem campos internos', async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  const snapshot = await assertSucceeds(getDoc(doc(db, 'studentsPublic/student-a')));
  assert.equal(snapshot.data().displayNameOrNickname, 'Atleta A');
  assert.equal(snapshot.data().storyBeforeAcademy, 'História autorizada para publicação.');
  assert.equal(snapshot.data().ownerUid, undefined);
  assert.equal(snapshot.data().isMinor, undefined);
  assert.equal(snapshot.data().lgpdConsentAccepted, undefined);
  assert.equal(snapshot.data().moderationStatus, undefined);
});



test('dono não pode alterar a unidade nem aprovar o responsável por conta própria', async () => {
  await seed('students/student-a', completeStudent());
  const db = signedIn(users.studentA);
  await assertFails(updateDoc(doc(db, 'students/student-a'), {
    unitName: 'Jardim Primavera',
  }));
  await assertFails(updateDoc(doc(db, 'students/student-a'), {
    guardianApprovalStatus: 'aprovado',
  }));
});

test('dono não consegue ocultar perfil deixando a projeção pública ativa', async () => {
  const source = completeStudent();
  await seed('students/student-a', source);
  await seed('studentsPublic/student-a', publicProjection(source));
  const db = signedIn(users.studentA);
  await assertFails(updateDoc(doc(db, 'students/student-a'), {
    moderationStatus: 'oculto',
  }));
});

test('dono consegue ocultar perfil removendo a projeção no mesmo batch', async () => {
  const source = completeStudent();
  await seed('students/student-a', source);
  await seed('studentsPublic/student-a', publicProjection(source));
  const db = signedIn(users.studentA);
  const batch = writeBatch(db);
  batch.update(doc(db, 'students/student-a'), { moderationStatus: 'oculto' });
  batch.delete(doc(db, 'studentsPublic/student-a'));
  await assertSucceeds(batch.commit());
});


test('professor não aprova nem publica sem prova privada do consentimento', async () => {
  const source = completeStudent({ moderationStatus: 'aguardando_aprovacao' });
  await seed('students/student-c', source);
  // Intencionalmente não cria athletePrivate/student-c.

  const db = signedIn(users.professorA);
  const batch = writeBatch(db);
  batch.update(doc(db, 'students/student-c'), {
    moderationStatus: 'aprovado',
    approvedBy: 'Professor de teste',
    reviewNote: '',
    termVerified: false,
    guardianApprovalStatus: 'aprovado',
    belt: 'Branca',
    stripes: 0,
  });
  batch.set(doc(db, 'studentsPublic/student-c'), publicProjection(source));
  await assertFails(batch.commit());
});

test('professor da unidade aprova e publica somente a projeção permitida no mesmo batch', async () => {
  const source = {
    ownerUid: users.studentA.uid,
    displayNameOrNickname: 'Atleta C',
    useAvatarInsteadOfPhoto: true,
    isMinor: false,
    unitName: 'Campos Elíseos',
    classGroup: 'Adulto',
    belt: 'Branca',
    stripes: 0,
    playStyle: '',
    competitions: [],
    courses: [],
    trainingStartDate: '2025-01',
    trainingDuration: '1 ano',
    initialGoal: 'Aprender',
    motivationToStart: 'Evoluir',
    storyBeforeAcademy: 'História autorizada.',
    mainChallenges: '',
    nextGoals: 'Continuar treinando',
    studentTestimonial: '',
    milestones: [],
    achievementsSummary: [],
    beforeAfterAuthorized: false,
    lgpdConsentAccepted: true,
    moderationStatus: 'aguardando_aprovacao',
  };
  await seed('students/student-c', source);
  await seed('athletePrivate/student-c', {
    ownerUid: users.studentA.uid,
    unitName: 'Campos Elíseos',
    contact: '21999990006',
    termDeclared: false,
    consentVersion: '2026-12-02-v1',
    consentAcceptedAt: new Date(),
  });

  const db = signedIn(users.professorA);
  const batch = writeBatch(db);
  batch.update(doc(db, 'students/student-c'), {
    moderationStatus: 'aprovado',
    approvedBy: 'Professor de teste',
    reviewNote: '',
    termVerified: false,
    guardianApprovalStatus: 'aprovado',
    belt: 'Branca',
    stripes: 0,
  });
  batch.set(doc(db, 'studentsPublic/student-c'), {
    displayNameOrNickname: source.displayNameOrNickname,
    useAvatarInsteadOfPhoto: source.useAvatarInsteadOfPhoto,
    unitName: source.unitName,
    classGroup: source.classGroup,
    trainingDuration: source.trainingDuration,
    trainingStartDate: source.trainingStartDate,
    belt: 'Branca',
    stripes: 0,
    playStyle: source.playStyle,
    competitions: source.competitions,
    courses: source.courses,
    initialGoal: source.initialGoal,
    motivationToStart: source.motivationToStart,
    storyBeforeAcademy: source.storyBeforeAcademy,
    mainChallenges: source.mainChallenges,
    nextGoals: source.nextGoals,
    studentTestimonial: source.studentTestimonial,
    milestones: source.milestones,
    achievementsSummary: source.achievementsSummary,
  });

  await assertSucceeds(batch.commit());
  const published = await assertSucceeds(getDoc(doc(db, 'studentsPublic/student-c')));
  assert.equal(published.data().displayNameOrNickname, 'Atleta C');
  assert.equal(published.data().ownerUid, undefined);
  assert.equal(published.data().contact, undefined);
});

test('aluno não pode criar ou alterar a projeção pública', async () => {
  const db = signedIn(users.studentA);
  await assertFails(setDoc(doc(db, 'studentsPublic/student-a'), {
    displayNameOrNickname: 'Nome alterado',
    useAvatarInsteadOfPhoto: true,
    unitName: 'Campos Elíseos',
    classGroup: 'Adulto',
    trainingDuration: '1 ano',
    trainingStartDate: '2025-01',
    belt: 'Branca',
    stripes: 0,
    playStyle: '',
    competitions: [],
    courses: [],
    initialGoal: 'Aprender',
    motivationToStart: 'Evoluir',
    storyBeforeAcademy: '',
    mainChallenges: '',
    nextGoals: 'Continuar treinando',
    studentTestimonial: '',
    milestones: [],
    achievementsSummary: [],
  }));
});

test('um aluno não lê o documento privado de outro atleta', async () => {
  await assertFails(getDoc(doc(signedIn(users.studentA), 'students/student-b')));
});

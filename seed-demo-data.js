const admin = require('firebase-admin');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
const fs = require('fs');
const path = require('path');

function getServiceAccount() {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'serviceAccountKey.json')));
  } catch {
    return undefined;
  }
}

const serviceAccount = getServiceAccount();
admin.initializeApp({
  credential: serviceAccount
    ? admin.cert(serviceAccount)
    : admin.applicationDefault(),
  projectId: 'djs-home-chores',
});

const db = getFirestore(admin.getApp());

const WAGE_PER_HOUR = 15;
const WAGE_PER_MINUTE = WAGE_PER_HOUR / 60;

const CHORE_DEFINITIONS = [
  { title: 'Take out trash', durationMin: 8, category: 'outdoor' },
  { title: 'Pick up dog poop', durationMin: 10, category: 'pet-care' },
  { title: 'Wash dishes', durationMin: 20, category: 'kitchen' },
  { title: 'Vacuum living room', durationMin: 15, category: 'cleaning' },
  { title: 'Make bed', durationMin: 5, category: 'cleaning' },
  { title: 'Feed the dog', durationMin: 5, category: 'pet-care' },
  { title: 'Water plants', durationMin: 10, category: 'outdoor' },
  { title: 'Clean bedroom', durationMin: 20, category: 'cleaning' },
  { title: 'Take out recycling', durationMin: 5, category: 'outdoor' },
  { title: 'Fold laundry', durationMin: 15, category: 'laundry' },
  { title: 'Sweep porch', durationMin: 10, category: 'outdoor' },
  { title: 'Wash car', durationMin: 30, category: 'outdoor' },
  { title: 'Mow lawn', durationMin: 30, category: 'outdoor' },
  { title: 'Clean bathroom', durationMin: 20, category: 'cleaning' },
  { title: 'Load dishwasher', durationMin: 8, category: 'kitchen' },
];

function getEarnings(durationMin) {
  return Math.round(durationMin * WAGE_PER_MINUTE * 100) / 100;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function daysAgoDate(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function clearCollection(name) {
  const snapshot = await db.collection(name).get();
  const batch = db.batch();
  snapshot.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
}

async function seedData() {
  console.log('Clearing existing data...');
  await clearCollection('chores');
  await clearCollection('transactions');
  await clearCollection('redemption_requests');
  await clearCollection('choreSuggestions');

  const knownUsers = [
    { uid: '5UTMjxZG1jO8lolv6t3gmMB9Lew1', displayName: 'Alisha Jaitley', email: 'alisha.jaitley@gmail.com', photoURL: 'https://lh3.googleusercontent.com/a-/ALV-UjXBlwlZE7TDOru3jJCe85agf7uidlCLxpAvZFcKJfoadQzG9a-V6gNSYdOWkShrWBj-6NS1FgXx7MqCwUDWw6EO21j1lRBy9S5olFbL_TiPS7pRYXQWqaniAb6lMkEarTjAdxF6L1s1KEK5jZuTA5tVHkqVjKLw6kCKumc9pSfVlPSXcH7n9hRSHLSEOSk7M8yhg1vRJsycdwCQIKbfFV8r52r1I0-PcA4gGg9Lot6XeLCC-fy6fyzkXO0jNOc8w21d7DKLgLqSqMaCVa8fESkI3KWbvBB1eRGd0vha4azsUBEChNk6G76iST9ZiYNZjBwoj80QpHYYnfStHLmexogrnQkRALLpbn8LnhKEnA797VTaNr1tN-2YzAKCpkAvSzbQph8t3OpOuKP0eCZFNVqs-J6K_t9Ok5NvkozciFqqFjvAJFMSmJqgKovknPEMrT9dsTepfi5FDg3991-kimnASL85pGeLtzeBAFV2KDpr2aZnvKK_g9eH-y5x-JSLdROnAIGCtIdXrrgJJEFFzfzLq1OKtUBkJBQiuaC9tO8H5LRH1flVG3nX_fwW3LP2r8hcJnu7i7hUn8kWJc2SQvtbaPzUPq3cRO2Hq9jGHoEWytxojvJKYgnMsP_KNVtj38yTi8YRNwWvHY6tKgyTzJmUj8lXx_RtL1cUpE3qT2L6ZbPU3YaLxT7bFkPtKjeu15Khx2uSW4xGx0u6fRo1w3xKx8RjVw-Gk1Vt6uRpwb3MnK38w6K3lQmM5vr-HqCf0R1YQWtBHBLFftjfYeCf5UtjSyPw2Lce_D7nLBNrLDkRKrgQW3w8YtDG3OOZU0dSPtj5kkcrCPlB0HUpg5F4fEFFv0KSpXbMhDN80YIwXVYkzMEzE86pU0A6jZ_5VMpORI-QTVMYg9-TGJQq0w8s_xCQjC-xfOOY3F2u_qQzL4g0g6w0FxuP7wCkq9KVWVqM1KnxZQ3x3KkqhJG3S2JQjfYTlJ0XRlJ5gRwnXqJQ2k_3OltJuF8rN3NSZnqDB8N2wQm1q80Ch7y2kL4YlM7nHlMh8lTLT8tZUtvqTqYOgkLlTcLWvqU3pHqYHk3DnUxC5NxYqTKEGkNSwVnQq6gF_1s6t6UQo' },
    { uid: 'LYWvdfRzgePyLH5KdZ2i1ACKu5g2', displayName: 'Vibha Jaitley', email: 'vibha.jaitley@gmail.com', photoURL: 'https://lh3.googleusercontent.com/a/ACg8ocJdk6lfSjQ0kot9Bz-m5uj7QjT3NFrAoaHWBErixXWw9YO-ycd6=s96-c' },
    { uid: 'TmGHhGkhYeeHjCV4VbkuuDw5rZK2', displayName: 'Suruchi Jaitley', email: 'suruchijaitley@gmail.com', photoURL: 'https://lh3.googleusercontent.com/a/ACg8ocLg_g8a9ALLnfkJqI5S2IASsDoexOZlV-InhpB4i1rAWhNfUAbP=s96-c' },
    { uid: 'eZxdrlJhByc3TsjBfWP50Olt2Gf1', displayName: 'Divesh Jaitley', email: 'djaitley@gmail.com', photoURL: 'https://lh3.googleusercontent.com/a/ACg8ocL4EjM4uq_lo_3Dpnfn_u1rtMhYuprq0gckIkjm91Ll6A9J5RGt=s96-c' },
    { uid: 'gEoqfujqXQgkSc9mVCTaDPtK6w42', displayName: 'Divesh Jaitley', email: 'diveshjaitley@gmail.com', photoURL: 'https://lh3.googleusercontent.com/a/ACg8ocL0FboBRPHH60oQPMFUpE3C4cf0y_ls2-119zmxFbGWRJszkXPyDw=s96-c' },
    { uid: 'gPn2CVHjSSfzDQXepa1SkKyVuX43', displayName: 'Yaash Jaitley', email: 'yaash.jaitley@gmail.com', photoURL: 'https://lh3.googleusercontent.com/a/ACg8ocLKSrZW1Ms7EmRXUJXzRGRdrbYigUyzlLcm248xBBaJjeT0YVs=s96-c' },
  ];

  const parentEmails = ['diveshjaitley@gmail.com', 'suruchijaitley@gmail.com'];
  const parentIds = [];
  const kidIds = [];

  const userBatch = db.batch();
  for (const u of knownUsers) {
    const role = parentEmails.includes(u.email) ? 'parent' : 'child';
    const userData = {
      uid: u.uid,
      displayName: u.displayName,
      email: u.email,
      photoURL: u.photoURL,
      role: role,
      balance: 0,
      createdAt: Timestamp.fromDate(new Date()),
      lastLogin: Timestamp.fromDate(new Date()),
      lastChoreClaimed: null,
      lastChoreCompleted: null,
    };
    userBatch.set(db.collection('users').doc(u.uid), userData);
    if (role === 'parent') parentIds.push(u.uid);
    else kidIds.push(u.uid);
  }
  await userBatch.commit();

  console.log('Users loaded:', knownUsers.length, '- Parents:', parentIds.length, '- Kids:', kidIds.length);

  if (parentIds.length === 0 || kidIds.length === 0) {
    console.error('Need at least 1 parent and 1 kid user in Firebase Auth.');
    process.exit(1);
  }

  const parentId = parentIds[0];

  console.log('Seeding chore suggestions...');
  const suggestionBatch = db.batch();
  CHORE_DEFINITIONS.forEach((def, i) => {
    suggestionBatch.set(db.collection('choreSuggestions').doc(), {
      title: def.title,
      description: '',
      durationMin: def.durationMin,
      earnings: getEarnings(def.durationMin),
      category: def.category,
      isDefault: true,
      createdBy: '',
      createdAt: Timestamp.fromDate(new Date()),
      sortOrder: i
    });
  });
  suggestionBatch.set(db.collection('choreSuggestions').doc('__seeded__'), { initialized: true });
  await suggestionBatch.commit();

  console.log('Seeding chores for 4 trailing weeks...');
  const batchSize = 500;
  let batch = db.batch();
  let opCount = 0;

  const now = new Date();
  const fourWeeksAgo = daysAgoDate(28);

  const totalChores = 120;
  const chores = [];

  for (let i = 0; i < totalChores; i++) {
    const def = CHORE_DEFINITIONS[i % CHORE_DEFINITIONS.length];
    const daysOffset = Math.floor((i / totalChores) * 28);
    const choreDate = new Date(fourWeeksAgo.getTime() + daysOffset * 24 * 60 * 60 * 1000 + randomInt(0, 86400000));
    const dueDate = new Date(choreDate.getTime() + randomInt(1, 7) * 24 * 60 * 60 * 1000);

    const statusRoll = Math.random();
    let status;
    if (statusRoll < 0.25) status = 'completed';
    else if (statusRoll < 0.45) status = 'open';
    else if (statusRoll < 0.65) status = 'assigned';
    else if (statusRoll < 0.85) status = 'pending_confirmation';
    else status = 'overdue';

    const assignedTo = status === 'open' ? null : kidIds[randomInt(0, kidIds.length - 1)];

    const chore = {
      title: def.title,
      description: `${def.title} - estimated ${def.durationMin} minutes`,
      dueDate: Timestamp.fromDate(dueDate),
      earnings: getEarnings(def.durationMin),
      status,
      category: def.category,
      assignedTo,
      assignedAt: assignedTo ? Timestamp.fromDate(choreDate) : null,
      createdBy: parentId,
      createdAt: Timestamp.fromDate(choreDate),
      penaltyAmount: 0,
      penaltyAppliedAt: null,
      updatedAt: null,
      completedAt: null,
      confirmedAt: null,
      confirmedBy: null,
    };

    if (status === 'completed') {
      const completedAt = new Date(choreDate.getTime() + randomInt(1, 3) * 24 * 60 * 60 * 1000);
      chore.completedAt = Timestamp.fromDate(completedAt);
      chore.confirmedAt = Timestamp.fromDate(new Date(completedAt.getTime() + randomInt(0, 1) * 24 * 60 * 60 * 1000));
      chore.confirmedBy = parentId;
      chore.updatedAt = chore.confirmedAt;
    } else if (status === 'pending_confirmation') {
      chore.completedAt = Timestamp.fromDate(new Date(choreDate.getTime() + randomInt(1, 3) * 24 * 60 * 60 * 1000));
      chore.updatedAt = chore.completedAt;
    } else if (status === 'assigned') {
      chore.updatedAt = Timestamp.fromDate(choreDate);
    }

    chores.push(chore);
  }

  for (const chore of chores) {
    const ref = db.collection('chores').doc();
    batch.set(ref, chore);
    opCount++;
    if (opCount >= batchSize) {
      await batch.commit();
      batch = db.batch();
      opCount = 0;
    }
  }
  if (opCount > 0) await batch.commit();

  console.log('Seeding transactions and updating balances...');
  const completedChores = chores.filter((c) => c.status === 'completed' && c.assignedTo);
  const balanceUpdates = {};

  completedChores.forEach((chore) => {
    if (!balanceUpdates[chore.assignedTo]) balanceUpdates[chore.assignedTo] = 0;
    balanceUpdates[chore.assignedTo] += chore.earnings;
  });

  const txBatch = db.batch();
  completedChores.forEach((chore) => {
    txBatch.set(db.collection('transactions').doc(), {
      userId: chore.assignedTo,
      type: 'chore_completion',
      amount: chore.earnings,
      description: `Completed: ${chore.title}`,
      choreId: chore.id || '',
      createdAt: chore.confirmedAt || chore.completedAt || now,
    });
  });

  const userBalBatch = db.batch();
  Object.entries(balanceUpdates).forEach(([uid, balance]) => {
    userBalBatch.update(db.collection('users').doc(uid), { balance: Math.round(balance * 100) / 100 });
  });
  await txBatch.commit();
  await userBalBatch.commit();

  console.log('Seeding redemption requests...');
  const reqBatch = db.batch();
  kidIds.forEach((kidId, idx) => {
    const reqAmount = (idx + 1) * 2.0;
    reqBatch.set(db.collection('redemption_requests').doc(), {
      userId: kidId,
      userName: '',
      amount: reqAmount,
      status: 'approved',
      createdAt: Timestamp.fromDate(daysAgoDate(randomInt(7, 14))),
      processedAt: Timestamp.fromDate(daysAgoDate(randomInt(5, 10))),
      processedBy: parentId,
    });
  });
  await reqBatch.commit();

  console.log('Seed complete!');
  console.log('Summary:', knownUsers.length, 'users,', chores.length, 'chores,', completedChores.length, 'transactions,', kidIds.length, 'redemptions');
}

seedData().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

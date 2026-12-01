import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { before, describe, it } from 'node:test';
import { createClient } from '@supabase/supabase-js';

const activeProduct = 'd0000000-0000-4000-8000-000000000001';
const hiddenProduct = 'd0000000-0000-4000-8000-000000000002';
const password = 'printlab-local-fixture-only';
const runId = randomUUID();
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aLS8AAAAASUVORK5CYII=',
  'base64'
);

let api;
let key;
let anonymous;
let owner;
let other;
let admin;
let inactive;
let inactiveRequest;

function localStatus() {
  let status;
  try {
    const output = execSync('supabase status --output json', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    });
    status = JSON.parse(output);
  } catch {
    throw new Error('No se pudo leer el estado de Supabase local. Ejecuta npm run db:start.');
  }

  const endpoint = new URL(status.API_URL);
  assert.ok(
    ['http://127.0.0.1:54321/', 'http://localhost:54321/'].includes(endpoint.href),
    'La batería solo se ejecuta en la instancia local del repositorio'
  );
  const publicKey = status.ANON_KEY ?? status.PUBLISHABLE_KEY;
  const serviceKey = status.SERVICE_ROLE_KEY ?? status.SECRET_KEY;
  assert.ok(publicKey && serviceKey, 'Faltan las claves de la instancia local');
  return { endpoint: endpoint.origin, publicKey, serviceKey };
}

function client(token = key) {
  return createClient(api, token, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
}

function success({ data, error }) {
  assert.equal(error, null, error?.message);
  return data;
}

function email(name) {
  return `${name}-${runId}@example.com`;
}

async function createActor(service, name, attributes = {}) {
  const address = email(name);
  const { user } = success(await service.auth.admin.createUser({
    email: address,
    password,
    email_confirm: true,
    user_metadata: { name }
  }));
  if (Object.keys(attributes).length) {
    success(await service.from('profiles').update(attributes).eq('id', user.id).select().single());
  }
  const session = client();
  success(await session.auth.signInWithPassword({ email: address, password }));
  return { id: user.id, email: address, session };
}

function requestPayload(actor, title = 'Solicitud ficticia M4') {
  return { client_id: actor.id, title, request_type: 'GENERAL_3D', status: 'PENDING' };
}

async function createRequest(actor, title) {
  return success(await actor.session.from('requests').insert(requestPayload(actor, title)).select().single());
}

function quotePayload(requestId, overrides = {}) {
  return {
    request_id: requestId,
    admin_id: admin.id,
    price_total: 180,
    estimated_days: 3,
    status: 'SENT',
    ...overrides
  };
}

async function issueQuote() {
  const request = await createRequest(owner);
  const quote = success(await admin.session.from('quotes').insert(quotePayload(request.id)).select().single());
  success(await admin.session.from('requests').update({ status: 'QUOTED' }).eq('id', request.id).select().single());
  return { request, quote };
}

async function putFile(actor, bucket, path, bytes = png, mimeType = 'image/png') {
  const { session } = success(await actor.session.auth.getSession());
  const response = await fetch(`${api}/storage/v1/object/${bucket}/${path}`, {
    method: 'PUT',
    headers: {
      apikey: key,
      Authorization: `Bearer ${session.access_token}`,
      'Content-Type': mimeType,
      'x-upsert': 'true'
    },
    body: bytes
  });
  await response.text();
  return response;
}

before(async () => {
  const status = localStatus();
  api = status.endpoint;
  key = status.publicKey;
  anonymous = client();
  const service = client(status.serviceKey);
  owner = await createActor(service, 'cliente-m4');
  other = await createActor(service, 'otro-cliente-m4');
  admin = await createActor(service, 'admin-m4', { role: 'ADMIN' });
  inactive = await createActor(service, 'inactivo-m4', { is_active: false });
  inactiveRequest = success(await service.from('requests').insert(requestPayload(inactive)).select().single());
});

describe('Auth y perfiles', () => {
  it('M4-01 registra una cuenta y crea su perfil CLIENT con el nombre', async () => {
    const signup = client();
    const { user, session } = success(await signup.auth.signUp({
      email: email('alta-m4'),
      password,
      options: { data: { name: 'Registro ficticio', role: 'ADMIN' } }
    }));
    assert.ok(session?.access_token);
    const profile = success(await signup.from('profiles').select('full_name,role,is_active').eq('id', user.id).single());
    assert.deepEqual(profile, { full_name: 'Registro ficticio', role: 'CLIENT', is_active: true });
  });

  it('M4-02 valida la sesión iniciada ante Auth', async () => {
    const { user } = success(await owner.session.auth.getUser());
    assert.equal(user.id, owner.id);
    assert.equal(user.email, owner.email);
  });

  it('M4-03 rechaza una contraseña incorrecta', async () => {
    const { error } = await client().auth.signInWithPassword({ email: owner.email, password: 'incorrecta' });
    assert.equal(error?.code, 'invalid_credentials');
  });

  it('M4-04 renueva una sesión mediante el token de actualización', async () => {
    const instance = client();
    const signedIn = success(await instance.auth.signInWithPassword({ email: owner.email, password }));
    const refreshed = success(await instance.auth.refreshSession({ refresh_token: signedIn.session.refresh_token }));
    assert.equal(refreshed.user.id, owner.id);
    assert.ok(refreshed.session.access_token);
  });

  it('M4-05 permite que el dueño actualice su teléfono', async () => {
    const profile = success(await owner.session.from('profiles').update({ phone: '5550104' })
      .eq('id', owner.id).select('phone,role').single());
    assert.deepEqual(profile, { phone: '5550104', role: 'CLIENT' });
  });
});

describe('API, persistencia y permisos', () => {
  it('M4-06 expone el producto activo del seed al visitante', async () => {
    const rows = success(await anonymous.from('catalog_products').select('id').in('id', [activeProduct, hiddenProduct]));
    assert.deepEqual(rows, [{ id: activeProduct }]);
  });

  it('M4-07 permite a administración consultar productos ocultos', async () => {
    const row = success(await admin.session.from('catalog_products').select('is_active').eq('id', hiddenProduct).single());
    assert.equal(row.is_active, false);
  });

  it('M4-08 conserva una solicitud en una sesión independiente', async () => {
    const written = await createRequest(owner, 'Persistencia entre sesiones');
    const reader = client();
    success(await reader.auth.signInWithPassword({ email: owner.email, password }));
    const read = success(await reader.from('requests').select().eq('id', written.id).single());
    assert.equal(read.title, 'Persistencia entre sesiones');
    assert.equal(read.client_id, owner.id);
    assert.equal(read.status, 'PENDING');
  });

  it('M4-09 guarda una edición y permite eliminar una solicitud pendiente propia', async () => {
    const request = await createRequest(owner);
    const edited = success(await owner.session.from('requests').update({ title: 'Título actualizado' })
      .eq('id', request.id).select().single());
    assert.equal(edited.title, 'Título actualizado');
    const removed = success(await owner.session.from('requests').delete().eq('id', request.id).select('id'));
    assert.deepEqual(removed, [{ id: request.id }]);
    assert.deepEqual(success(await owner.session.from('requests').select('id').eq('id', request.id)), []);
  });

  it('M4-10 permite a administración ver una solicitud que otro cliente no puede consultar', async () => {
    const request = await createRequest(owner);
    assert.deepEqual(success(await other.session.from('requests').select('id').eq('id', request.id)), []);
    assert.deepEqual(
      success(await admin.session.from('requests').select('id').eq('id', request.id)),
      [{ id: request.id }]
    );
  });

  it('M4-11 impide crear una solicitud a nombre de otro cliente', async () => {
    const { error } = await other.session.from('requests').insert(requestPayload(owner));
    assert.equal(error?.code, '42501');
  });

  it('M4-12 limita cada perfil a su titular y administración', async () => {
    assert.deepEqual(success(await other.session.from('profiles').select('id').eq('id', owner.id)), []);
    assert.deepEqual(success(await admin.session.from('profiles').select('id').eq('id', owner.id)), [{ id: owner.id }]);
  });

  it('M4-13 impide a un cliente cambiar su rol', async () => {
    const { error } = await owner.session.from('profiles').update({ role: 'ADMIN' }).eq('id', owner.id);
    assert.equal(error?.code, '42501');
    const profile = success(await owner.session.from('profiles').select('role').eq('id', owner.id).single());
    assert.equal(profile.role, 'CLIENT');
  });

  it('M4-14 el perfil inactivo puede identificarse y queda excluido de solicitudes', async () => {
    const profile = success(await inactive.session.from('profiles').select('is_active').eq('id', inactive.id).single());
    assert.equal(profile.is_active, false);
    assert.deepEqual(
      success(await inactive.session.from('requests').select('id').eq('id', inactiveRequest.id)), []
    );
    const { error } = await inactive.session.from('requests').insert(requestPayload(inactive));
    assert.equal(error?.code, '42501');
  });

  it('M4-15 el cliente puede cancelar una solicitud que ya revisó administración', async () => {
    const { request } = await issueQuote();
    const canceled = success(await owner.session.from('requests').update({ status: 'CANCELED' })
      .eq('id', request.id).select('status').single());
    assert.equal(canceled.status, 'CANCELED');
  });
});

describe('Cotizaciones y pedidos', () => {
  it('M4-16 conserva la cotización enviada y permite leerla al titular', async () => {
    const { quote } = await issueQuote();
    const visible = success(await owner.session.from('quotes').select('price_total,status').eq('id', quote.id).single());
    assert.deepEqual(visible, { price_total: 180, status: 'SENT' });
  });

  it('M4-17 rechaza un precio total de cero', async () => {
    const request = await createRequest(owner);
    const { error } = await admin.session.from('quotes').insert(quotePayload(request.id, { price_total: 0 }));
    assert.equal(error?.code, '23514');
  });

  it('M4-18 rechaza un plazo de cero y admite un plazo sin informar', async () => {
    const request = await createRequest(owner);
    const { error } = await admin.session.from('quotes').insert(quotePayload(request.id, { estimated_days: 0 }));
    assert.equal(error?.code, '23514');
    const quote = success(await admin.session.from('quotes')
      .insert(quotePayload(request.id, { estimated_days: null })).select('estimated_days').single());
    assert.equal(quote.estimated_days, null);
  });

  it('M4-19 aceptar una cotización cierra la solicitud y crea un pedido propio', async () => {
    const { request, quote } = await issueQuote();
    const order = success(await owner.session.rpc('accept_quote', { p_quote_id: quote.id }));
    assert.equal(order.status, 'QUEUE');
    assert.equal(order.client_id, owner.id);
    assert.equal(order.quote_id, quote.id);
    assert.equal(success(await owner.session.from('quotes').select('status').eq('id', quote.id).single()).status, 'ACCEPTED');
    assert.equal(success(await owner.session.from('requests').select('status').eq('id', request.id).single()).status, 'CLOSED');
    assert.deepEqual(success(await other.session.from('orders').select('id').eq('id', order.id)), []);
  });

  it('M4-20 dos aceptaciones simultáneas crean exactamente un pedido', async () => {
    const { quote } = await issueQuote();
    const accept = () => owner.session.rpc('accept_quote', { p_quote_id: quote.id });
    const results = await Promise.all([accept(), accept()]);
    assert.equal(results.filter(({ error }) => !error).length, 1);
    assert.equal(results.find(({ error }) => error)?.error.code, '22023');
    assert.equal(success(await admin.session.from('orders').select('id').eq('quote_id', quote.id)).length, 1);
  });

  it('M4-21 rechazar una cotización cambia su estado sin crear pedido', async () => {
    const { quote } = await issueQuote();
    const rejected = success(await owner.session.rpc('reject_quote', { p_quote_id: quote.id }));
    assert.equal(rejected.status, 'REJECTED');
    assert.deepEqual(success(await owner.session.from('orders').select('id').eq('quote_id', quote.id)), []);
  });

  it('M4-22 otro cliente no puede modificar la decisión de una cotización', async () => {
    const { quote } = await issueQuote();
    const { error } = await other.session.rpc('accept_quote', { p_quote_id: quote.id });
    assert.equal(error?.code, '42501');
    const unchanged = success(await admin.session.from('quotes').select('status').eq('id', quote.id).single());
    assert.equal(unchanged.status, 'SENT');
  });
});

describe('Archivos en Storage', () => {
  it('M4-23 persiste el adjunto y documenta su descarga pública en el modelo local', async () => {
    const request = await createRequest(owner);
    const path = `${request.id}/adjunto.png`;
    const uploaded = await putFile(owner, 'request-files', path);
    assert.ok(uploaded.ok, `Storage devolvió ${uploaded.status}`);
    const url = `${api}/storage/v1/object/public/request-files/${path}`;
    const record = success(await owner.session.from('requests').update({
      attachment_url: url,
      attachment_name: 'adjunto.png',
      attachment_type: 'image/png',
      attachment_kind: 'IMAGE'
    }).eq('id', request.id).select('attachment_url').single());
    const download = await fetch(record.attachment_url);
    assert.ok(download.ok);
    assert.deepEqual(Buffer.from(await download.arrayBuffer()), png);
  });

  it('M4-24 rechaza la carga de un adjunto de otro cliente', async () => {
    const request = await createRequest(owner);
    const response = await putFile(other, 'request-files', `${request.id}/ajeno.png`);
    assert.ok([400, 401, 403].includes(response.status), `Storage devolvió ${response.status}`);
  });

  it('M4-25 rechaza el tipo MIME PDF para una solicitud', async () => {
    const request = await createRequest(owner);
    const response = await putFile(owner, 'request-files', `${request.id}/archivo.pdf`, Buffer.from('%PDF-1.4'), 'application/pdf');
    assert.ok([400, 415].includes(response.status), `Storage devolvió ${response.status}`);
  });

  it('M4-26 permite repetir la carga del avatar en la ruta propia de Angular', async () => {
    const path = `${owner.id}/profile.png`;
    assert.ok((await putFile(owner, 'avatars', path)).ok);
    assert.ok((await putFile(owner, 'avatars', path)).ok);
    const response = await fetch(`${api}/storage/v1/object/public/avatars/${path}`);
    assert.ok(response.ok);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), png);
  });

  it('M4-27 la carga de imágenes de catálogo requiere administración', async () => {
    const path = `${activeProduct}/${runId}.png`;
    const denied = await putFile(owner, 'catalog-products', path);
    assert.ok([400, 401, 403].includes(denied.status), `Storage devolvió ${denied.status}`);
    assert.ok((await putFile(admin, 'catalog-products', path)).ok);
  });
});

'use server'

import { cookies } from 'next/headers'
import { supabase } from '@/lib/supabase'

export type Entry = {
  id: string
  name: string
  phone: string
  games: number[][]
  paid: boolean
  created_at: string
}

const COOKIE_NAME = 'bolao_admin'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 dias

function onlyDigits(value: string) {
  return value.replace(/\D/g, '')
}

function validateSubmit(input: { name: string; phone: string; games: number[][] }) {
  const name = input.name.trim()
  if (name.length < 2 || name.length > 80) {
    return 'Nome deve ter entre 2 e 80 caracteres.'
  }

  const phone = onlyDigits(input.phone)
  if (phone.length < 8 || phone.length > 20) {
    return 'WhatsApp deve ter entre 8 e 20 dígitos.'
  }

  if (!Array.isArray(input.games) || input.games.length === 0) {
    return 'Informe pelo menos um jogo.'
  }

  for (const game of input.games) {
    if (!Array.isArray(game) || game.length !== 6) {
      return 'Cada jogo deve ter exatamente 6 números.'
    }
    const seen = new Set<number>()
    for (const n of game) {
      if (!Number.isInteger(n) || n < 1 || n > 60 || seen.has(n)) {
        return 'Os números de cada jogo devem ser inteiros entre 1 e 60, sem repetição.'
      }
      seen.add(n)
    }
  }

  return null
}

async function adminSession(): Promise<boolean> {
  const cookieStore = await cookies()
  return cookieStore.get(COOKIE_NAME)?.value === '1'
}

export async function submitEntryAction(input: {
  name: string
  phone: string
  games: number[][]
}): Promise<{ ok: boolean; error?: string }> {
  const validation = validateSubmit(input)
  if (validation) {
    return { ok: false, error: validation }
  }

  const name = input.name.trim()
  const phone = onlyDigits(input.phone)
  const games = input.games.map((game) => [...game].sort((a, b) => a - b))

  try {
    const { error } = await supabase.from('palpites').insert([
      { name, phone, games, paid: false },
    ])

    if (error) {
      console.error('[supabase] erro ao inserir palpite:', error)
      return { ok: false, error: 'Não foi possível registrar. Tente novamente.' }
    }

    return { ok: true }
  } catch (err) {
    console.error('[supabase] exceção ao inserir palpite:', err)
    return { ok: false, error: 'Não foi possível registrar. Tente novamente.' }
  }
}

export async function adminLoginAction(password: string): Promise<{ ok: boolean }> {
  if (password === process.env.ADMIN_PASSWORD) {
    try {
      const cookieStore = await cookies()
      cookieStore.set(COOKIE_NAME, '1', {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: COOKIE_MAX_AGE,
      })
      return { ok: true }
    } catch (err) {
      console.error('[admin] erro ao definir cookie:', err)
      return { ok: false }
    }
  }
  return { ok: false }
}

export async function adminLogoutAction(): Promise<{ ok: boolean }> {
  try {
    const cookieStore = await cookies()
    cookieStore.set(COOKIE_NAME, '', {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 0,
    })
    return { ok: true }
  } catch (err) {
    console.error('[admin] erro ao remover cookie:', err)
    return { ok: true }
  }
}

export async function adminSessionAction(): Promise<{ ok: boolean }> {
  return { ok: await adminSession() }
}

export async function getEntriesAction(): Promise<{
  ok: boolean
  error?: string
  entries?: Entry[]
}> {
  if (!(await adminSession())) {
    return { ok: false, error: 'unauthorized' }
  }

  try {
    const { data, error } = await supabase
      .from('palpites')
      .select('id, name, phone, games, paid, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('[supabase] erro ao listar palpites:', error)
      return { ok: false, error: 'Não foi possível carregar os palpites.' }
    }

    return {
      ok: true,
      entries: (data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        phone: row.phone,
        games: row.games ?? [],
        paid: !!row.paid,
        created_at: row.created_at,
      })),
    }
  } catch (err) {
    console.error('[supabase] exceção ao listar palpites:', err)
    return { ok: false, error: 'Não foi possível carregar os palpites.' }
  }
}

export async function togglePaidAction(id: string, paid: boolean): Promise<{ ok: boolean; error?: string }> {
  if (!(await adminSession())) {
    return { ok: false, error: 'unauthorized' }
  }

  try {
    const { error } = await supabase.from('palpites').update({ paid }).eq('id', id)

    if (error) {
      console.error('[supabase] erro ao alternar pago:', error)
      return { ok: false, error: 'Não foi possível atualizar o status.' }
    }

    return { ok: true }
  } catch (err) {
    console.error('[supabase] exceção ao alternar pago:', err)
    return { ok: false, error: 'Não foi possível atualizar o status.' }
  }
}

export async function deleteEntryAction(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!(await adminSession())) {
    return { ok: false, error: 'unauthorized' }
  }

  try {
    const { error } = await supabase.from('palpites').delete().eq('id', id)

    if (error) {
      console.error('[supabase] erro ao remover palpite:', error)
      return { ok: false, error: 'Não foi possível remover o palpite.' }
    }

    return { ok: true }
  } catch (err) {
    console.error('[supabase] exceção ao remover palpite:', err)
    return { ok: false, error: 'Não foi possível remover o palpite.' }
  }
}

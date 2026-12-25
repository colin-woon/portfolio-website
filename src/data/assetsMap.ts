import {
  logo42,
  apuLogo,
  kewdooLogo,
  newswavLogo,
  alphvLogo,
  memorieLogo,
  oumLogo,
  ustWin,
  iotaWin,
  umhackWin,
  vhackWin,
  godamlahWin,
  hacklabWin,
} from '../assets'

/**
 * Repeatable local asset maps keyed by `asset_key` in profile.yaml.
 * Drop a new PNG/JPG into src/assets/ and add one line here to bind it.
 */
export const orgLogoMap: Record<string, string> = {
  '42kl': logo42,
  apu: apuLogo,
  newswav: newswavLogo,
  kewdoo: kewdooLogo,
  alphv: alphvLogo,
  memorie: memorieLogo,
  oum: oumLogo,
}

export const hackathonPhotoMap: Record<string, string> = {
  ust_2025: ustWin,
  iota_2025: iotaWin,
  umhack_2025: umhackWin,
  vhack_2025: vhackWin,
  godamlah_2025: godamlahWin,
  hacklab_2025: hacklabWin,
}

export function getOrgLogo(assetKey?: string): string | undefined {
  if (!assetKey) return undefined
  return orgLogoMap[assetKey]
}

export function getHackathonPhoto(assetKey?: string): string | undefined {
  if (!assetKey) return undefined
  return hackathonPhotoMap[assetKey]
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

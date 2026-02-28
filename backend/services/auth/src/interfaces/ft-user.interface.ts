/**
 * Respuesta cruda de /v2/me de la API de 42
 * Solo los campos que nos interesan para el RPG
 */
export interface FtApiUserResponse {
  id: number;
  email: string;
  login: string;
  first_name: string;
  last_name: string;
  usual_full_name: string | null;
  usual_first_name: string | null;
  url: string;
  phone: string | null;
  displayname: string;
  kind: string;
  image: {
    link: string | null;
    versions: {
      large: string | null;
      medium: string | null;
      small: string | null;
      micro: string | null;
    };
  } | null;
  "staff?": boolean;
  correction_point: number;
  pool_month: string | null;
  pool_year: string | null;
  location: string | null;
  wallet: number;
  cursus_users: Array<{
    id: number;
    begin_at: string;
    end_at: string | null;
    grade: string | null;
    level: number;
    skills: Array<{ id: number; name: string; level: number }>;
    cursus_id: number;
    has_coalition: boolean;
    cursus: {
      id: number;
      created_at: string;
      name: string;
      slug: string;
      kind: string;
    };
  }>;
  projects_users: Array<{
    id: number;
    final_mark: number | null;
    status: string;
    "validated?": boolean | null;
    marked_at: string | null;
    updated_at: string;
    project: {
      id: number;
      name: string;
      slug: string;
    };
  }>;
}

/**
 * Respuesta del endpoint /oauth/token de 42
 */
export interface FtTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
  created_at: number;
}
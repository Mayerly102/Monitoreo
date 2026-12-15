

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 222 (class 1259 OID 24578)
-- Name: hosts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.hosts (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    ip character varying(45) NOT NULL,
    sistema_operativo character varying(50),
    token_agente character varying(100) NOT NULL,
    activo boolean DEFAULT true,
    creado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    token character varying(64)
);


--
-- TOC entry 221 (class 1259 OID 24577)
-- Name: hosts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.hosts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 3524 (class 0 OID 0)
-- Dependencies: 221
-- Name: hosts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.hosts_id_seq OWNED BY public.hosts.id;


--
-- TOC entry 226 (class 1259 OID 32786)
-- Name: incidentes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.incidentes (
    id integer NOT NULL,
    trigger_id integer,
    host_id integer,
    severidad character varying(20) NOT NULL,
    valor_detectado numeric(5,2) NOT NULL,
    mensaje text NOT NULL,
    correo_enviado boolean DEFAULT false,
    estado character varying(20) DEFAULT 'ACTIVO'::character varying,
    fecha_deteccion timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    comentario_resolucion text,
    fecha_resolucion timestamp with time zone
);


--
-- TOC entry 225 (class 1259 OID 32785)
-- Name: incidentes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.incidentes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 3525 (class 0 OID 0)
-- Dependencies: 225
-- Name: incidentes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.incidentes_id_seq OWNED BY public.incidentes.id;


--
-- TOC entry 216 (class 1259 OID 16386)
-- Name: metricas_sistema; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.metricas_sistema (
    id integer NOT NULL,
    fecha timestamp without time zone NOT NULL,
    cpu_uso numeric(5,2) NOT NULL,
    ram_total numeric(5,2) NOT NULL,
    ram_usada numeric(5,2) NOT NULL,
    host_id integer DEFAULT 1,
    disco_total numeric(8,2) DEFAULT 0,
    disco_usado numeric(8,2) DEFAULT 0,
    uptime_segundos bigint DEFAULT 0,
    red_rx_kb numeric(10,2) DEFAULT 0,
    red_tx_kb numeric(10,2) DEFAULT 0,
    cpu_temp numeric(5,2),
    top_procesos jsonb DEFAULT '[]'::jsonb,
    servicios jsonb DEFAULT '[]'::jsonb
);


--
-- TOC entry 215 (class 1259 OID 16385)
-- Name: metricas_sistema_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.metricas_sistema_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 3526 (class 0 OID 0)
-- Dependencies: 215
-- Name: metricas_sistema_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.metricas_sistema_id_seq OWNED BY public.metricas_sistema.id;


--
-- TOC entry 218 (class 1259 OID 16393)
-- Name: roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    codigo character varying(30) NOT NULL,
    nombre character varying(50) NOT NULL,
    icono character varying(10),
    descripcion text
);


--
-- TOC entry 217 (class 1259 OID 16392)
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 3527 (class 0 OID 0)
-- Dependencies: 217
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- TOC entry 224 (class 1259 OID 32770)
-- Name: triggers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.triggers (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    host_id integer,
    metrica character varying(20) NOT NULL,
    umbral numeric(5,2) NOT NULL,
    severidad character varying(20) NOT NULL,
    correo_destino character varying(150),
    activo boolean DEFAULT true,
    ultimo_envio timestamp without time zone,
    creado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT triggers_metrica_check CHECK (((metrica)::text = ANY ((ARRAY['cpu'::character varying, 'ram'::character varying])::text[]))),
    CONSTRAINT triggers_severidad_check CHECK (((severidad)::text = ANY ((ARRAY['informativo'::character varying, 'bajo'::character varying, 'medio'::character varying, 'alto'::character varying])::text[])))
);


--
-- TOC entry 223 (class 1259 OID 32769)
-- Name: triggers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.triggers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 3528 (class 0 OID 0)
-- Dependencies: 223
-- Name: triggers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.triggers_id_seq OWNED BY public.triggers.id;


--
-- TOC entry 220 (class 1259 OID 16404)
-- Name: usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    password character varying(255) NOT NULL,
    cargo character varying(80),
    rol_id integer NOT NULL,
    activo boolean DEFAULT true,
    ultimo_acceso timestamp without time zone,
    creado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- TOC entry 219 (class 1259 OID 16403)
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 3529 (class 0 OID 0)
-- Dependencies: 219
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- TOC entry 3339 (class 2604 OID 24581)
-- Name: hosts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hosts ALTER COLUMN id SET DEFAULT nextval('public.hosts_id_seq'::regclass);


--
-- TOC entry 3345 (class 2604 OID 32789)
-- Name: incidentes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incidentes ALTER COLUMN id SET DEFAULT nextval('public.incidentes_id_seq'::regclass);


--
-- TOC entry 3326 (class 2604 OID 16389)
-- Name: metricas_sistema id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metricas_sistema ALTER COLUMN id SET DEFAULT nextval('public.metricas_sistema_id_seq'::regclass);


--
-- TOC entry 3335 (class 2604 OID 16396)
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- TOC entry 3342 (class 2604 OID 32773)
-- Name: triggers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.triggers ALTER COLUMN id SET DEFAULT nextval('public.triggers_id_seq'::regclass);


--
-- TOC entry 3336 (class 2604 OID 16407)
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- TOC entry 3362 (class 2606 OID 24585)
-- Name: hosts hosts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hosts
    ADD CONSTRAINT hosts_pkey PRIMARY KEY (id);


--
-- TOC entry 3364 (class 2606 OID 24587)
-- Name: hosts hosts_token_agente_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hosts
    ADD CONSTRAINT hosts_token_agente_key UNIQUE (token_agente);


--
-- TOC entry 3366 (class 2606 OID 24595)
-- Name: hosts hosts_token_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.hosts
    ADD CONSTRAINT hosts_token_key UNIQUE (token);


--
-- TOC entry 3370 (class 2606 OID 32796)
-- Name: incidentes incidentes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incidentes
    ADD CONSTRAINT incidentes_pkey PRIMARY KEY (id);


--
-- TOC entry 3352 (class 2606 OID 16391)
-- Name: metricas_sistema metricas_sistema_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metricas_sistema
    ADD CONSTRAINT metricas_sistema_pkey PRIMARY KEY (id);


--
-- TOC entry 3354 (class 2606 OID 16402)
-- Name: roles roles_codigo_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_codigo_key UNIQUE (codigo);


--
-- TOC entry 3356 (class 2606 OID 16400)
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- TOC entry 3368 (class 2606 OID 32779)
-- Name: triggers triggers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.triggers
    ADD CONSTRAINT triggers_pkey PRIMARY KEY (id);


--
-- TOC entry 3358 (class 2606 OID 16415)
-- Name: usuarios usuarios_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key UNIQUE (email);


--
-- TOC entry 3360 (class 2606 OID 16413)
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- TOC entry 3374 (class 2606 OID 32802)
-- Name: incidentes incidentes_host_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incidentes
    ADD CONSTRAINT incidentes_host_id_fkey FOREIGN KEY (host_id) REFERENCES public.hosts(id) ON DELETE CASCADE;


--
-- TOC entry 3375 (class 2606 OID 32797)
-- Name: incidentes incidentes_trigger_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incidentes
    ADD CONSTRAINT incidentes_trigger_id_fkey FOREIGN KEY (trigger_id) REFERENCES public.triggers(id) ON DELETE CASCADE;


--
-- TOC entry 3371 (class 2606 OID 24589)
-- Name: metricas_sistema metricas_sistema_host_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.metricas_sistema
    ADD CONSTRAINT metricas_sistema_host_id_fkey FOREIGN KEY (host_id) REFERENCES public.hosts(id);


--
-- TOC entry 3373 (class 2606 OID 32780)
-- Name: triggers triggers_host_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.triggers
    ADD CONSTRAINT triggers_host_id_fkey FOREIGN KEY (host_id) REFERENCES public.hosts(id) ON DELETE CASCADE;


--
-- TOC entry 3372 (class 2606 OID 16416)
-- Name: usuarios usuarios_rol_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_rol_id_fkey FOREIGN KEY (rol_id) REFERENCES public.roles(id) ON UPDATE CASCADE ON DELETE RESTRICT;




--
-- PostgreSQL database dump complete
--




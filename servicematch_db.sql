--
-- PostgreSQL database dump
--

\restrict ozRatKQWvaV7cLEM1XSyXeepI6YbaUmr4dHhvHuR52DaFDNjkosEfJF44eCKDLG

-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

-- Started on 2026-12-01 12:54:41

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 5083 (class 0 OID 16391)
-- Dependencies: 220
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (user_id, full_name, email, password_hash, phone, role, created_at) FROM stdin;
\.


--
-- TOC entry 5097 (class 0 OID 16536)
-- Dependencies: 234
-- Data for Name: admin_actions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_actions (action_id, admin_id, action_type, action_description, created_at) FROM stdin;
\.


--
-- TOC entry 5085 (class 0 OID 16412)
-- Dependencies: 222
-- Data for Name: provider_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.provider_profiles (provider_id, user_id, experience_years, verification_status, description, created_at) FROM stdin;
\.


--
-- TOC entry 5099 (class 0 OID 16553)
-- Dependencies: 236
-- Data for Name: availability; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.availability (availability_id, provider_id, day_of_week, start_time, end_time) FROM stdin;
\.


--
-- TOC entry 5087 (class 0 OID 16434)
-- Dependencies: 224
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (category_id, category_name, description, created_at) FROM stdin;
\.


--
-- TOC entry 5089 (class 0 OID 16447)
-- Dependencies: 226
-- Data for Name: services; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.services (service_id, provider_id, category_id, service_name, price, description, created_at) FROM stdin;
\.


--
-- TOC entry 5093 (class 0 OID 16489)
-- Dependencies: 230
-- Data for Name: service_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.service_requests (request_id, customer_id, service_id, request_date, scheduled_date, status, address, created_at) FROM stdin;
\.


--
-- TOC entry 5095 (class 0 OID 16516)
-- Dependencies: 232
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reviews (review_id, request_id, rating, comment, created_at) FROM stdin;
\.


--
-- TOC entry 5091 (class 0 OID 16472)
-- Dependencies: 228
-- Data for Name: service_areas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.service_areas (area_id, provider_id, city, area_name, pincode) FROM stdin;
\.


--
-- TOC entry 5105 (class 0 OID 0)
-- Dependencies: 233
-- Name: admin_actions_action_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admin_actions_action_id_seq', 1, false);


--
-- TOC entry 5106 (class 0 OID 0)
-- Dependencies: 235
-- Name: availability_availability_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.availability_availability_id_seq', 1, false);


--
-- TOC entry 5107 (class 0 OID 0)
-- Dependencies: 223
-- Name: categories_category_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categories_category_id_seq', 1, false);


--
-- TOC entry 5108 (class 0 OID 0)
-- Dependencies: 221
-- Name: provider_profiles_provider_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.provider_profiles_provider_id_seq', 1, false);


--
-- TOC entry 5109 (class 0 OID 0)
-- Dependencies: 231
-- Name: reviews_review_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reviews_review_id_seq', 1, false);


--
-- TOC entry 5110 (class 0 OID 0)
-- Dependencies: 227
-- Name: service_areas_area_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.service_areas_area_id_seq', 1, false);


--
-- TOC entry 5111 (class 0 OID 0)
-- Dependencies: 229
-- Name: service_requests_request_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.service_requests_request_id_seq', 1, false);


--
-- TOC entry 5112 (class 0 OID 0)
-- Dependencies: 225
-- Name: services_service_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.services_service_id_seq', 1, false);


--
-- TOC entry 5113 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_user_id_seq', 1, false);


-- Completed on 2026-12-01 12:54:41

--
-- PostgreSQL database dump complete
--

\unrestrict ozRatKQWvaV7cLEM1XSyXeepI6YbaUmr4dHhvHuR52DaFDNjkosEfJF44eCKDLG


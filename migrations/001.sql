create schema if not exists jet;
revoke all on schema jet from public;
create table jet.game(id int primary key, data jsonb not null);
create table jet.attempts(ip text primary key, since timestamptz, hits int);
create table jet.photos(id uuid primary key, body bytea not null, mime text not null);

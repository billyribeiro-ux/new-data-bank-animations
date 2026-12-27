import { mount } from "svelte";
import Reader from "../src/lib/dispatch/Reader.svelte";
import { sites } from "../src/lib/dispatch/catalog";
const { id, section } = document.body.dataset;
mount(Reader, { target: document.body, props: { site: sites[Number(id)], solo: Number(section) } });

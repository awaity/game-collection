<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import {
  Sprout,
  ArrowUpRight,
  ChevronDown,
  Clock3,
  Github,
  Hand,
  Keyboard,
  Play,
  Search,
  Smartphone,
  Volume2,
} from "lucide-vue-next";
import { games, gameHref, assetHref, categories, matches, portable } from "./catalog";
import brandMark from '../../../shared/brand/mark.svg?raw';

const expanded = ref<string | null>(null);
const category = ref('全部');
const query = ref('');
const visibleGames = computed(() => games.filter(game => matches(game,category.value,query.value)));
const returnKey = `kaiju.lobby.${location.pathname}.return`;
const rememberGame = (event: MouseEvent, slug: string) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  try {
    sessionStorage.setItem(returnKey, JSON.stringify({slug, genre:category.value, search:query.value}));
  } catch { /* Local files can run without browser storage. */ }
};
let returning = '';
try {
  const saved = sessionStorage.getItem(returnKey);
  if (saved) {
    sessionStorage.removeItem(returnKey);
    const {slug, genre, search} = JSON.parse(saved);
    const game = games.find(item=>item.slug===slug);
    if (!location.hash && game && categories.includes(genre) && typeof search==='string' && matches(game,genre,search)) {
      category.value=genre;
      query.value=search;
      returning=game.slug;
    }
  }
} catch { /* An invalid snapshot should not block a new session. */ }
onMounted(()=>{
  if (!returning) return;
  const card=document.getElementById(`${returning}-title`)?.closest('article');
  card?.scrollIntoView({block:'center',behavior:'instant'});
  card?.querySelector<HTMLAnchorElement>('.game-cover')?.focus({preventScroll:true});
});
const toggleGuide = (slug: string) => {
  expanded.value = expanded.value === slug ? null : slug;
};
</script>

<template>
  <a class="skip-link" href="#games">跳到游戏列表</a>
  <div class="site-shell">
    <header class="site-header flex items-center justify-between">
      <a class="brand" :href="portable?'./index.html':'./'" aria-label="开局游戏首页">
        <span class="brand-icon" aria-hidden="true" v-html="brandMark"></span>
        <span class="brand-name">开局游戏</span>
      </a>
      <nav class="top-nav" aria-label="主导航">
        <a class="active" href="#games">游戏大厅</a>
        <a class="how-link" href="#how-to">怎么玩</a>
        <a
          class="github-link"
          href="https://github.com/awaity/game-collection"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="在 GitHub 查看项目源码（新窗口）"
          ><Github :size="19" aria-hidden="true" /><span>GitHub</span
          ><ArrowUpRight :size="13" class="external-icon" aria-hidden="true"
        /></a>
      </nav>
    </header>

    <main>
      <section class="intro" aria-labelledby="page-title">
        <img class="airship" :src="assetHref('wash/airship.webp')" alt="" />
        <div class="intro-copy">
          <h1 id="page-title">{{ portable?'开局游戏 · 离线厅':'开局游戏大厅' }}</h1>
          <p>休息一下，开一局。</p>
        </div>
      </section>

      <section id="games" class="games-section" aria-labelledby="games-title">
        <div class="section-heading flex items-center gap-3">
          <h2 id="games-title" class="inline-flex items-center gap-2"><Sprout :size="25" aria-hidden="true"/>挑一款喜欢的</h2>
          <span aria-live="polite">{{ visibleGames.length }} 款</span>
          <label class="game-search flex items-center gap-2 ml-auto">
            <Search :size="18" aria-hidden="true" />
            <input type="search" name="game-search" v-model="query" placeholder="搜索游戏或玩法" aria-label="搜索游戏或玩法" />
          </label>
        </div>
        <div class="game-finder">
          <div role="group" aria-label="游戏分类" class="game-genres">
            <button v-for="name in categories" :key="name" type="button"
              :aria-pressed="category === name" @click="category = name">{{ name }}</button>
          </div>
        </div>
        <p v-if="!visibleGames.length" class="game-empty">
          没有符合条件的游戏。<button type="button" @click="query = ''; category = '全部'">查看全部</button>
        </p>
        <div class="games-grid">
          <article
            v-for="(game, index) in visibleGames"
            :key="game.slug"
            :class="['game-card', `theme-${game.theme}`]"
            :aria-labelledby="`${game.slug}-title`"
          >
            <a
              class="game-cover"
              :href="gameHref(game.slug)"
              @click="rememberGame($event, game.slug)"
              :aria-label="`开始玩${game.title}`"
            >
              <img
                :src="assetHref(game.cover)"
                :alt="game.coverAlt"
                :loading="index < 4 ? 'eager' : 'lazy'"
                :fetchpriority="index === 0 ? 'high' : 'auto'"
                width="840"
                height="630"
                :style="{ objectPosition: game.coverPosition }"
              />
              <span v-if="game.tags.includes('同屏双人')" class="cover-badge">双人合作</span>
            </a>
            <div class="game-info">
              <div class="game-title-row">
                <h3 :id="`${game.slug}-title`">{{ game.title }}</h3>
                <span class="game-time"
                  ><Clock3 :size="13" aria-hidden="true" />{{
                    game.duration
                  }}</span
                >
              </div>
              <p class="game-subtitle">{{ game.subtitle }}</p>
              <div class="game-actions">
                <a class="play-button" :href="gameHref(game.slug)" @click="rememberGame($event,game.slug)"
                  ><Play
                    :size="15"
                    fill="currentColor"
                    aria-hidden="true"
                  />开始游戏</a
                >
                <button
                  type="button"
                  class="guide-button"
                  :aria-expanded="expanded === game.slug"
                  :aria-controls="`${game.slug}-guide`"
                  @click="toggleGuide(game.slug)"
                >
                  玩法说明<ChevronDown
                    :size="16"
                    :class="{ rotated: expanded === game.slug }"
                    aria-hidden="true"
                  />
                </button>
              </div>
              <div
                v-show="expanded === game.slug"
                :id="`${game.slug}-guide`"
                class="game-guide"
              >
                <div>{{ game.description }}</div>
                <ul class="game-tags flex flex-wrap gap-2" aria-label="游戏特点">
                  <li v-for="tag in game.tags" :key="tag">{{ tag }}</li>
                </ul>
                <p>
                  <Smartphone :size="17" aria-hidden="true" /><span
                    ><strong>手机</strong>{{ game.controls.touch }}</span
                  >
                </p>
                <p>
                  <Keyboard :size="17" aria-hidden="true" /><span
                    ><strong>电脑</strong>{{ game.controls.keyboard }}</span
                  >
                </p>
                <p class="game-tip">{{ game.tip }}</p>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section id="how-to" class="how-to" aria-labelledby="how-to-title">
        <div class="how-heading">
          <h2 id="how-to-title">不用研究，直接上手。</h2>
          <p>跑酷、塔防、射击与经营，找到你的下一局。</p>
        </div>
        <div class="how-grid">
          <div class="how-item">
            <span class="how-icon"><Hand :size="22" aria-hidden="true" /></span>
            <div>
              <h3>手机轻触或滑动</h3>
              <p>种植、跳跃、走位，各有各的乐趣。</p>
            </div>
          </div>
          <div class="how-item">
            <span class="how-icon"
              ><MousePointer2 :size="22" aria-hidden="true"
            /></span>
            <div>
              <h3>电脑鼠标或键盘</h3>
              <p>拖动鼠标，或使用 WASD、方向键。</p>
            </div>
          </div>
          <div class="how-item">
            <span class="how-icon"
              ><Volume2 :size="22" aria-hidden="true"
            /></span>
            <div>
              <h3>按自己的节奏玩</h3>
              <p>随时暂停、静音，失手了就再来一局。</p>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <p>
        <span class="footer-mark" aria-hidden="true" v-html="brandMark"></span>开局游戏<span
          >认真做一点好玩的。</span
        >
      </p>
      <a
        href="https://github.com/awaity/game-collection"
        target="_blank"
        rel="noopener noreferrer"
        >项目与更新<ArrowUpRight :size="14" aria-hidden="true"
      /></a>
    </footer>
  </div>
</template>

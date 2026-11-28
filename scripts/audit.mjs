#!/usr/bin/env node
// LinguaMaster 3.1 deterministic source smoke audit.
// Does not access Supabase, mutate user data or require credentials.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'

const root=process.cwd()
const report=[]
let failed=0
const read=(name)=>readFileSync(join(root,name),'utf8')
const check=(name,ok)=>{report.push({name,pass:Boolean(ok)});if(!ok)failed++}
const walk=(dir)=>{
  let out=[]
  for(const item of readdirSync(dir,{withFileTypes:true})){
    const path=join(dir,item.name)
    if(item.isDirectory())out=out.concat(walk(path))
    else if(/\.(jsx?|css)$/.test(item.name))out.push(path)
  }
  return out
}
const all=walk(join(root,'src'))
let importCount=0,broken=[]
for(const file of all){
  const code=readFileSync(file,'utf8')
  const re=/(?:import|export)\s+(?:[\s\S]*?\s+from\s*)?['"](\.[^'"]+)['"]/g
  for(const m of code.matchAll(re)){
    const raw=resolve(dirname(file),m[1])
    const candidates=[raw,raw+'.js',raw+'.jsx',raw+'.css',join(raw,'index.js'),join(raw,'index.jsx')]
    importCount++
    if(!candidates.some(existsSync))broken.push(file.replace(root+'/','')+' → '+m[1])
  }
}
check('Relative imports resolve ('+importCount+')',broken.length===0)
const app=read('src/App.jsx'),html=read('index.html'),shell=read('src/components/LinguaShell.jsx')
const source=read('src/utils/db.js'),auth=read('src/components/AuthScreen.jsx')
check('All ten feature screens wired', (app.match(/<FeatureScreenV3 kind=/g)||[]).length===10)
check('Feature screens receive authenticated user', (app.match(/user=\{user\} onNav=\{navigate\}>/g)||[]).length===10)
check('Responsive nav and 3.1 branding',shell.includes("LinguaMaster 4.0")&&shell.includes('lm-bottom-nav'))
check('Georgian document and accessible viewport',html.includes('lang="ka"')&&!html.includes('user-scalable=no'))
check('No published default admin password hint',!auth.includes('admin123456'))
check('Progress saving propagates errors',source.includes("if (error) throw error"))
check('XP updates use atomic server RPC',source.includes("supabase.rpc('increment_xp'"))
check('Design supports reduced motion',read('src/styles/linguamaster3-31.css').includes('prefers-reduced-motion'))

const queueFiles = [
  source,
  read('src/screens/FlashcardScreenV3.jsx'),
  read('src/screens/FlashcardScreen.jsx'),
]
const queueFilter = /\.from\(['"]practice_queue['"]\)[\s\S]{0,240}?\.eq\(['"]status['"]/m
const badQueueStatus = queueFiles.some(src => queueFilter.test(src) || /\bword_id:\s*wordId,\s*status:\s*['"]active['"]/.test(src))
check('Practice queue API matches actual database columns', !badQueueStatus)
check('Direct-message notification filters actual receiver_id', app.includes('filter:\`receiver_id=eq.') && !app.includes('filter:\`recipient_id=eq.'))
check('3.1 screen polish and responsive clipping loaded', app.includes('linguamaster3-qa.css') && read('src/styles/linguamaster3-qa.css').includes('overflow-x:clip'))

const appRoutes = read('src/App.jsx')
const prefs = read('src/screens/SettingsScreen.jsx')
const custom = read('src/screens/CustomWordsScreen.jsx')
const shellCode = read('src/components/LinguaShell.jsx')
check('Learning pages split into lazy-loaded modules', appRoutes.split(' = lazy(() => import(').length - 1 >= 12)
check('Page error recovery boundary installed', shellCode.includes('PageErrorBoundary')&&existsSync(join(root,'src/components/PageErrorBoundary.jsx')))
check('Profile preference failures reach visible UI', prefs.includes('setError(\'თემის შენახვა')&&prefs.includes('setError(\'ტექსტის ზომა'))
check('Custom vocabulary load and delete errors handled', custom.includes('.finally(() => { if (active) setLoading(false) })')&&custom.includes('setError(\'სიტყვის წაშლა'))
check('New reliability styles loaded', appRoutes.includes('linguamaster3-reliability.css'))


const duelApi=read('src/utils/duels.js')
const duelScreen=read('src/screens/DuelScreen.jsx')
const bank=read('src/utils/wordBank.js')
const dbContent=read('src/utils/db.js')
check('Duel lifecycle uses authenticated server RPCs',duelApi.includes("rpc('duel_secure_respond'")&&duelApi.includes("rpc('duel_answer_checked'")&&!duelApi.includes(".from('duels').update("))
check('Duel waits for both players and propagates errors',duelScreen.includes("phase === 'waiting'")&&duelScreen.includes('role="alert"')&&duelScreen.includes('submitDuelAnswer'))
check('Vocabulary loads on demand after authentication',!dbContent.includes("import { allWords } from '../data/words.js'")&&dbContent.includes("await import('../data/words.js')")&&bank.includes('nextCardFromProgress'))
check('Card pages reference modular word selection',read('src/screens/FlashcardScreenV3.jsx').includes('utils/wordBank.js')&&read('src/screens/FlashcardScreen.jsx').includes('utils/wordBank.js'))


check('Duel answers are graded only by the server',duelApi.includes('p_index: questionIndex')&&duelApi.includes('p_answer: answer')&&!duelApi.includes('p_correct:')&&duelScreen.includes('submitDuelAnswer(duel.id, q, inp)'))
check('Duel selection deduplicates word IDs',duelScreen.includes('const seen = new Set()')&&duelScreen.includes('seen.has(w.id)'))
check('Duel UI feedback derives from the saved score',duelScreen.includes('newScore > previousScore')&&!duelScreen.includes('norm(inp) ==='))

const syncHelpers=read('src/utils/duelSync.js')
check('Duel state regression tests exist', existsSync(join(root,'tests/duelSync.test.mjs'))&&syncHelpers.includes('deriveDuelView'))


check('Realtime receives new invitations and both participants updates',
 duelScreen.includes("event: 'INSERT'")&&
 duelScreen.includes("filter: 'opponent_id=eq.' + user.id")&&
 duelScreen.includes("filter: 'challenger_id=eq.' + user.id"))
check('Realtime polling, online and visibility recovery exist',
 duelScreen.includes("window.setInterval(")&&
 duelScreen.includes("window.addEventListener('online'")&&
 duelScreen.includes("document.addEventListener('visibilitychange'")&&
 duelScreen.includes('getDuelById(existingId)'))
check('Opponent updates preserve local submit feedback',
 duelScreen.includes('answerPendingRef.current')&&duelScreen.includes('feedbackTimerRef.current'))
check('Player connection indicator and refresh button available',
 duelScreen.includes('lm-duel-live')&&duelScreen.includes('onClick={manualRefresh}')&&
 app.includes('linguamaster3-34.css'))
check('User-specific duel view and stale event guards exist',
 syncHelpers.includes('deriveDuelView')&&syncHelpers.includes('shouldApplyDuelUpdate'))


check('3.6 visual and release branding',app.includes('linguamaster3-36.css')&&html.includes('LinguaMaster 4.0')&&auth.includes('>4.0</small>'))
check('Completed match history is available in lobby',duelScreen.includes('getRecentCompletedDuel(user.id)')&&duelScreen.includes('lm-duel-last-result'))
check('Network offline state is visible',duelScreen.includes("window.addEventListener('offline'")&&duelScreen.includes("connection === 'offline'"))
check('Duels reject stale regressing scores',syncHelpers.includes('terminal.has(current.status)')&&syncHelpers.includes("key of ['ch_answered'"))
check('Bundle budgets and CI regression gates exist',existsSync(join(root,'scripts/bundle-budget.mjs'))&&existsSync(join(root,'.github/workflows/verify.yml')))


const passwordForm=read('src/components/PasswordRecoveryScreen.jsx')
const stagingTest=read('scripts/e2e-staging.mjs')
const authApp=read('src/App.jsx')
const authUI=read('src/components/AuthScreen.jsx')
check('Password reset request is available without account enumeration',
 authUI.includes('resetPasswordForEmail')&&authUI.includes("mode==='forgot'")&&
 authUI.includes('თუ ამ ელფოსტაზე ანგარიში არსებობს'))
check('PASSWORD_RECOVERY event opens password update screen',
 authApp.includes("event === 'PASSWORD_RECOVERY'")&&
 authApp.includes('PasswordRecoveryScreen onComplete')&&
 passwordForm.includes('auth.updateUser({ password })'))
check('Recovering account shows success and requires new login',
 passwordForm.includes('auth.signOut()')&&
 passwordForm.includes('ახალი პაროლის შენახვა'))
check('Staging E2E explicitly refuses production and needs two QA accounts',
 stagingTest.includes("prodRef = 'bxnuxahaowecewtmstju'")&&
 stagingTest.includes('LM36_CONFIRM_STAGING')&&
 stagingTest.includes("signInWithPassword")&&
 stagingTest.includes("postgres_changes"))
check('Remaining legacy learning pages have scoped visual polish',
 read('src/screens/FriendsScreen.jsx').includes('lm36-polish')&&
 read('src/screens/CustomWordsScreen.jsx').includes('lm36-polish')&&
 read('src/screens/ProfileScreen.jsx').includes('lm36-polish')&&
 read('src/screens/SettingsScreen.jsx').includes('lm36-polish')&&
 authApp.includes('linguamaster3-36.css'))

check('Staging safety is tested without any external requests',existsSync(join(root,'tests/stagingGuard.test.mjs')))

const mission=read('src/components/StudyMission.jsx')
const world=read('src/utils/wordBank.js')
const flash4=read('src/screens/FlashcardScreenV3.jsx')
const ex4=read('src/screens/ExercisesScreen.jsx')
const grammar4=read('src/screens/GrammarScreenClean.jsx')
check('Version 4.0 theme imported',app.includes('linguamaster4.css')&&read('src/styles/linguamaster4.css').includes('prefers-reduced-motion'))
check('Transparent PNG interface assets are tracked',
 ['3d-book','3d-cards','3d-headphones','3d-trophy','3d-speech','3d-target'].every(x=>existsSync(join(root,'public/images/'+x+'.png'))))
check('Daily learning mission has three working routes',mission.includes("route: 'flashcards'")&&mission.includes("route: 'grammar'")&&mission.includes("route: 'exercises'")&&read('src/screens/HomeScreenV3.jsx').includes('<StudyMission'))
check('Keyboard flip and rating shortcuts installed',flash4.includes("event.code === 'Space'")&&flash4.includes("Digit1:'hard'")&&flash4.includes('window.removeEventListener'))
check('Exercise starter mode and failed progress recovery',ex4.includes('setStarterMode(')&&ex4.includes("getProgress(user.id, lang, true)")&&ex4.includes('setLoadError('))
check('Grammar modes translated and available',grammar4.includes('დონის შეფასება')&&grammar4.includes("setMode('diagnostic')"))
check('Time-based word review and repeatable tests',world.includes('reviewIntervalMs')&&existsSync(join(root,'tests/wordBank.test.mjs')))
check('Session security panel verifies and renews Supabase sessions',read('src/components/SessionSecurityPanel.jsx').includes('auth.getUser()')&&read('src/components/SessionSecurityPanel.jsx').includes('auth.refreshSession()')&&read('src/screens/SettingsScreen.jsx').includes('<SessionSecurityPanel'))
check('PNG favicon and no inline SVG icon',html.includes('type="image/png"')&&!html.includes('image/svg+xml'))

for(const item of report)console.log((item.pass?'PASS':'FAIL')+'  '+item.name)
if(broken.length)console.error('Broken imports:\n'+broken.join('\n'))
console.log('\nAudit: '+(report.length-failed)+'/'+report.length+' checks passed')
if(failed)process.exit(1)

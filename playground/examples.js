window.YAAR_EXAMPLES = [
 {
  "group": "basics",
  "key": "basics-01_namaste",
  "title": "namaste",
  "src": "// Pehla program — Hello World, desi style\nshuru karte hai\n  chillao \"Namaste Duniya! 🙏\"\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-02_variables",
  "title": "variables",
  "src": "// Variables aur types — maan lo, sab possible hai\nshuru karte hai\n  maan lo naam = \"Raju\"\n  maan lo umar = 25\n  maan lo paisa_double = pakka\n  maan lo girlfriend = khaali peeli\n  maan lo hobbies = [\"chai\", \"cricket\", \"memes\"]\n  maan lo profile = { shehar: \"Mumbai\", job: \"Developer\" }\n\n  chillao naam, \"ki umar hai\", umar\n  chillao \"Type check:\", kya_hai(naam), kya_hai(umar), kya_hai(paisa_double)\n  chillao \"Girlfriend:\", girlfriend, \"(\" + kya_hai(girlfriend) + \")\"\n  chillao \"Hobbies:\", hobbies, \"-> total\", lambai(hobbies)\n  chillao naam, \"rehta hai\", profile.shehar, \"mein aur hai ek\", profile[\"job\"]\n\n  umar += 1\n  chillao \"Birthday ke baad:\", umar\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-03_result",
  "title": "result",
  "src": "// Scene ye hai — exam result wala if/else\nshuru karte hai\n  jugaad result(marks) {\n    scene ye hai marks >= 90 {\n      le beta \"Topper! Sharma ji ka beta bhi jal gaya 🔥\"\n    } ya phir marks >= 60 {\n      le beta \"First class. Ghar pe khana milega.\"\n    } ya phir marks >= 33 {\n      le beta \"Pass ho gaye. Bas itna hi kaafi hai.\"\n    } warna {\n      le beta \"Fail. Chappal ready rakho 🩴\"\n    }\n  }\n\n  har ek m mein [95, 72, 40, 12] {\n    chillao m, \"->\", result(m)\n  }\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-04_pahada",
  "title": "pahada",
  "src": "// Pahada (multiplication table) — school wali yaadein\nshuru karte hai\n  maan lo number = 7\n  har ek i mein 1 se 10 {\n    chillao number + \" x \" + i + \" = \" + number * i\n  }\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-05_fizzbuzz",
  "title": "fizzbuzz",
  "src": "// FizzBuzz — har interview ka sabse purana meme\nshuru karte hai\n  har ek i mein 1 se 15 {\n    scene ye hai i % 15 == 0 {\n      chillao \"FizzBuzz\"\n    } ya phir i % 3 == 0 {\n      chillao \"Fizz\"\n    } ya phir i % 5 == 0 {\n      chillao \"Buzz\"\n    } warna {\n      chillao i\n    }\n  }\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-06_countdown",
  "title": "countdown",
  "src": "// Jab tak hai jaan — while loop, break aur continue\nshuru karte hai\n  maan lo rocket = 10\n  jab tak hai jaan rocket > 0 {\n    rocket -= 1\n    scene ye hai rocket % 2 == 1 { koi na }      // odd numbers skip\n    scene ye hai rocket == 2 {\n      chillao \"Abort! Mummy ne khaane pe bulaya 🍛\"\n      chal nikal\n    }\n    chillao \"T-minus\", rocket\n  }\n\n  // classic ginti karo loop\n  ginti karo (maan lo i = 3; i >= 1; i -= 1) {\n    chillao i + \"...\"\n  }\n  chillao \"Launch! 🚀\"\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-07_pattern",
  "title": "pattern",
  "src": "// Star pattern — har coding class ka pehla pyaar\nshuru karte hai\n  maan lo height = 5\n  har ek i mein 1 se height {\n    chillao \" \" * (height - i) + \"*\" * (2 * i - 1)\n  }\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-08_palindrome",
  "title": "palindrome",
  "src": "// Palindrome — ulta seedha ek jaisa?\nshuru karte hai\n  har ek shabd_ mein [\"naman\", \"yaar\", \"malayalam\", \"chai\"] {\n    scene ye hai shabd_ == ulta(shabd_) {\n      chillao shabd_, \"-> palindrome hai! ✅\"\n    } warna {\n      chillao shabd_, \"-> nahi hai (ulta:\", ulta(shabd_) + \")\"\n    }\n  }\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-09_chai_bill",
  "title": "chai bill",
  "src": "// Chai tapri ka bill — potli (dictionary) ka kamaal\nshuru karte hai\n  maan lo menu = { \"Cutting chai\": 15, \"Bun maska\": 30, \"Vada pav\": 25, \"Maggi\": 50 }\n  maan lo order = [\"Cutting chai\", \"Cutting chai\", \"Vada pav\", \"Pizza\"]\n  maan lo total = 0\n\n  har ek item mein order {\n    scene ye hai !hai_kya(menu, item) {\n      chillao item + \": bhai yeh tapri hai, restaurant nahi 😤\"\n      koi na\n    }\n    total += menu[item]\n    chillao item + \": Rs \" + menu[item]\n  }\n  chillao \"-\" * 24\n  chillao \"Total: Rs \" + total\n  chillao \"Udhaar chalega?\", total < 100\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-10_closures",
  "title": "closures",
  "src": "// Jugaad bhi value hai — closures aur higher-order functions\nshuru karte hai\n  jugaad counter_banao() {\n    maan lo count = 0\n    le beta jugaad () {\n      count += 1\n      le beta count\n    }\n  }\n  maan lo like_button = counter_banao()\n  like_button(); like_button()\n  chillao \"Likes:\", like_button()\n\n  jugaad map(list, f) {\n    maan lo naya = []\n    har ek x mein list { daal(naya, f(x)) }\n    le beta naya\n  }\n  jugaad filter(list, f) {\n    maan lo naya = []\n    har ek x mein list { scene ye hai f(x) { daal(naya, x) } }\n    le beta naya\n  }\n  chillao \"Squares:\", map(1 se 5, jugaad (x) { le beta x * x })\n  chillao \"Even:\", filter(1 se 10, jugaad (x) { le beta x % 2 == 0 })\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-11_guess_game",
  "title": "guess game",
  "src": "// Number guessing game — terminal mein: node bin/yaar.js examples/basics/11_guess_game.yaar\nshuru karte hai\n  maan lo secret = kismat(1, 50)\n  maan lo koshish = 0\n  chillao \"Maine 1 se 50 ke beech ek number socha hai. Guess karo!\"\n\n  jab tak hai jaan pakka {\n    maan lo jawab = batao(\"Tumhara guess: \")\n    scene ye hai jawab == khaali peeli {\n      chillao \"Chalo koi na, number tha\", secret\n      chal nikal\n    }\n    maan lo guess = sankhya(jawab)\n    koshish += 1\n    scene ye hai guess == secret {\n      chillao \"Ye hui na baat! \" + koshish + \" koshish mein pakad liya! 🎉\"\n      chal nikal\n    } ya phir guess < secret {\n      chillao \"Thoda upar socho ⬆️\"\n    } warna {\n      chillao \"Thoda neeche aao ⬇️\"\n    }\n  }\nkhatam tata bye bye\n"
 },
 {
  "group": "basics",
  "key": "basics-12_oops",
  "title": "oops",
  "src": "// Galti karo aur dekho YaarLang kaise roast karta hai\nshuru karte hai\n  maan lo score = 10\n  chillao scor\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-01_binary_search",
  "title": "binary search",
  "src": "// Binary search — O(log n). Aadha kaato, aadha chhodo.\nshuru karte hai\n  jugaad binary_search(arr, target) {\n    maan lo low = 0\n    maan lo high = lambai(arr) - 1\n    jab tak hai jaan low <= high {\n      maan lo mid = neeche((low + high) / 2)\n      scene ye hai arr[mid] == target {\n        le beta mid\n      } ya phir arr[mid] < target {\n        low = mid + 1\n      } warna {\n        high = mid - 1\n      }\n    }\n    le beta -1\n  }\n\n  maan lo marks = [12, 23, 35, 47, 58, 69, 71, 84, 92]\n  chillao \"47 mila index pe:\", binary_search(marks, 47)\n  chillao \"100 mila index pe:\", binary_search(marks, 100), \"(-1 = nahi mila, dil toot gaya 💔)\"\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-02_bubble_sort",
  "title": "bubble sort",
  "src": "// Bubble sort — O(n^2). Slow hai, par dil se hai.\nshuru karte hai\n  jugaad bubble_sort(list) {\n    maan lo n = lambai(list)\n    ginti karo (maan lo i = 0; i < n - 1; i += 1) {\n      maan lo swap_hua = nakko\n      ginti karo (maan lo j = 0; j < n - 1 - i; j += 1) {\n        scene ye hai list[j] > list[j + 1] {\n          maan lo temp = list[j]\n          list[j] = list[j + 1]\n          list[j + 1] = temp\n          swap_hua = pakka\n        }\n      }\n      scene ye hai !swap_hua { chal nikal }   // already sorted, chill\n    }\n    le beta list\n  }\n\n  chillao bubble_sort([64, 34, 25, 12, 22, 11, 90])\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-03_merge_sort",
  "title": "merge sort",
  "src": "// Merge sort — O(n log n). Divide and conquer, angrezon se seekha.\nshuru karte hai\n  jugaad merge(a, b) {\n    maan lo result = []\n    maan lo i = 0\n    maan lo j = 0\n    jab tak hai jaan i < lambai(a) aur j < lambai(b) {\n      scene ye hai a[i] <= b[j] {\n        daal(result, a[i]); i += 1\n      } warna {\n        daal(result, b[j]); j += 1\n      }\n    }\n    le beta result + kaato(a, i) + kaato(b, j)\n  }\n\n  jugaad merge_sort(arr) {\n    scene ye hai lambai(arr) <= 1 { le beta arr }\n    maan lo mid = neeche(lambai(arr) / 2)\n    le beta merge(merge_sort(kaato(arr, 0, mid)), merge_sort(kaato(arr, mid)))\n  }\n\n  chillao merge_sort([38, 27, 43, 3, 9, 82, 10])\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-04_quick_sort",
  "title": "quick sort",
  "src": "// Quick sort — pivot chuno, baaki ko line mein lagao\nshuru karte hai\n  jugaad quick_sort(arr) {\n    scene ye hai lambai(arr) <= 1 { le beta arr }\n    maan lo pivot = arr[0]\n    maan lo chhote = []\n    maan lo bade = []\n    har ek x mein kaato(arr, 1) {\n      scene ye hai x < pivot { daal(chhote, x) } warna { daal(bade, x) }\n    }\n    le beta quick_sort(chhote) + [pivot] + quick_sort(bade)\n  }\n\n  chillao quick_sort([10, 7, 8, 9, 1, 5])\n  // shortcut: built-in sort\n  chillao line_lagao([\"Raju\", \"Babu Rao\", \"Shyam\"])\n  chillao \"Ulta order:\", line_lagao([3, 1, 2], jugaad (a, b) { le beta b - a })\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-05_stack_brackets",
  "title": "stack brackets",
  "src": "// Stack — balanced brackets check. Last In, First Out (LIFO)\nshuru karte hai\n  jugaad balanced_hai(s) {\n    maan lo stack = []\n    maan lo jodi = { \")\": \"(\", \"]\": \"[\", \"}\": \"{\" }\n    har ek c mein s {\n      scene ye hai hai_kya(\"([{\", c) {\n        daal(stack, c)                       // push\n      } ya phir hai_kya(jodi, c) {\n        scene ye hai !stack ya nikaal(stack) != jodi[c] {   // pop\n          le beta nakko\n        }\n      }\n    }\n    le beta lambai(stack) == 0\n  }\n\n  har ek test mein [\"{[()]}\", \"([)]\", \"((chai))\", \"((\"] {\n    chillao test, \"->\", balanced_hai(test)\n  }\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-06_queue_bfs",
  "title": "queue bfs",
  "src": "// Queue + BFS — graph mein shortest path (dosti ka network)\nshuru karte hai\n  maan lo dosti = {\n    Raju: [\"Shyam\", \"Babu\"],\n    Shyam: [\"Raju\", \"Totla\"],\n    Babu: [\"Raju\", \"Kabira\"],\n    Totla: [\"Shyam\", \"Kabira\"],\n    Kabira: [\"Babu\", \"Totla\", \"Anuradha\"],\n    Anuradha: [\"Kabira\"]\n  }\n\n  jugaad bfs(start, end) {\n    maan lo queue = [[start]]          // queue of paths\n    maan lo dekha = { }\n    dekha[start] = pakka\n    jab tak hai jaan queue {\n      maan lo path = pehla_nikaal(queue)   // dequeue\n      maan lo node = path[-1]\n      scene ye hai node == end { le beta path }\n      har ek dost mein dosti[node] {\n        scene ye hai !hai_kya(dekha, dost) {\n          dekha[dost] = pakka\n          daal(queue, path + [dost])       // enqueue\n        }\n      }\n    }\n    le beta khaali peeli\n  }\n\n  maan lo rasta = bfs(\"Raju\", \"Anuradha\")\n  chillao \"Raju se Anuradha tak:\", jodo(rasta, \" -> \")\n  chillao \"Hops:\", lambai(rasta) - 1\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-07_linked_list",
  "title": "linked list",
  "src": "// Linked list — potli ke andar potli (node -> next)\nshuru karte hai\n  jugaad node(value) { le beta { value: value, next: khaali peeli } }\n\n  maan lo head = khaali peeli\n  har ek x mein [1, 2, 3, 4, 5] {      // aage se daalo (insert at head)\n    maan lo n = node(x)\n    n.next = head\n    head = n\n  }\n\n  jugaad print_list(h) {\n    maan lo parts = []\n    jab tak hai jaan h != khaali peeli {\n      daal(parts, h.value)\n      h = h.next\n    }\n    chillao jodo(parts, \" -> \") + \" -> khaali peeli\"\n  }\n\n  jugaad reverse(h) {\n    maan lo prev = khaali peeli\n    jab tak hai jaan h != khaali peeli {\n      maan lo agla = h.next\n      h.next = prev\n      prev = h\n      h = agla\n    }\n    le beta prev\n  }\n\n  print_list(head)\n  head = reverse(head)\n  print_list(head)\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-08_two_sum",
  "title": "two sum",
  "src": "// Two Sum — hashmap (potli) se O(n). LeetCode #1, sabka pehla pyaar.\nshuru karte hai\n  jugaad two_sum(nums, target) {\n    maan lo dekha = {}                     // value -> index\n    har ek i, x mein nums {\n      maan lo chahiye = target - x\n      scene ye hai hai_kya(dekha, chahiye) {\n        le beta [dekha[chahiye], i]\n      }\n      dekha[x] = i\n    }\n    le beta []\n  }\n\n  chillao two_sum([2, 7, 11, 15], 9)\n  chillao two_sum([3, 2, 4], 6)\n\n  // Bonus: word frequency count\n  maan lo ginti_potli = {}\n  har ek w mein todo(\"chai chai biscuit chai samosa biscuit\", \" \") {\n    ginti_potli[w] = (ginti_potli[w] ya 0) + 1\n  }\n  chillao ginti_potli\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-09_fibonacci_dp",
  "title": "fibonacci dp",
  "src": "// Dynamic Programming — Fibonacci: memoization vs tabulation\nshuru karte hai\n  maan lo memo = {}\n  jugaad fib(n) {\n    scene ye hai n <= 1 { le beta n }\n    scene ye hai hai_kya(memo, n) { le beta memo[n] }   // yaad hai!\n    memo[n] = fib(n - 1) + fib(n - 2)\n    le beta memo[n]\n  }\n  chillao \"fib(50) memo se:\", fib(50)\n\n  jugaad fib_table(n) {\n    maan lo dp = dabba(n + 1, 0)\n    dp[1] = 1\n    har ek i mein 2 se n { dp[i] = dp[i - 1] + dp[i - 2] }\n    le beta dp\n  }\n  chillao \"Pehle 10:\", kaato(fib_table(9), 0)\n\n  // Climbing stairs: 1 ya 2 step — kitne tareeke?\n  jugaad stairs(n) {\n    maan lo dp = dabba(n + 1, 0)\n    dp[0] = 1\n    dp[1] = 1\n    har ek i mein 2 se n { dp[i] = dp[i - 1] + dp[i - 2] }\n    le beta dp[n]\n  }\n  chillao \"10 seedhiyan chadhne ke tareeke:\", stairs(10)\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-10_hanoi",
  "title": "hanoi",
  "src": "// Recursion — Tower of Hanoi. Chhoti disk upar, badi neeche.\nshuru karte hai\n  maan lo moves = 0\n  jugaad hanoi(n, se_, tak, beech) {\n    scene ye hai n == 0 { le beta khaali peeli }\n    hanoi(n - 1, se_, beech, tak)\n    moves += 1\n    chillao \"Disk \" + n + \": \" + se_ + \" -> \" + tak\n    hanoi(n - 1, beech, tak, se_)\n  }\n  hanoi(3, \"A\", \"C\", \"B\")\n  chillao \"Total moves:\", moves, \"(2^3 - 1 = 7, maths kabhi jhooth nahi bolta)\"\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-11_permutations",
  "title": "permutations",
  "src": "// Backtracking — saare permutations. Choose, explore, un-choose.\nshuru karte hai\n  maan lo answers = []\n  jugaad permute(path, bache) {\n    scene ye hai lambai(bache) == 0 {\n      daal(answers, jodo(path))\n      le beta khaali peeli\n    }\n    har ek i, x mein bache {\n      daal(path, x)                                       // choose\n      permute(path, kaato(bache, 0, i) + kaato(bache, i + 1))  // explore\n      nikaal(path)                                        // un-choose\n    }\n  }\n  permute([], todo(\"ABC\"))\n  chillao answers, \"-> total\", lambai(answers)\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-12_sieve",
  "title": "sieve",
  "src": "// Sieve of Eratosthenes — primes: jo sirf 1 aur khud se divide hote hain (introverts)\nshuru karte hai\n  jugaad sieve(n) {\n    maan lo prime = dabba(n + 1, pakka)\n    prime[0] = nakko\n    prime[1] = nakko\n    maan lo p = 2\n    jab tak hai jaan p * p <= n {\n      scene ye hai prime[p] {\n        ginti karo (maan lo m = p * p; m <= n; m += p) { prime[m] = nakko }\n      }\n      p += 1\n    }\n    maan lo result = []\n    har ek i, is_prime mein prime { scene ye hai is_prime { daal(result, i) } }\n    le beta result\n  }\n  chillao sieve(60)\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-13_kadane",
  "title": "kadane",
  "src": "// Kadane's algorithm — maximum subarray sum (stock market ka best phase)\nshuru karte hai\n  jugaad max_subarray(nums) {\n    maan lo best = -anant\n    maan lo abhi = 0\n    har ek x mein nums {\n      abhi = sabse_bada(x, abhi + x)\n      best = sabse_bada(best, abhi)\n    }\n    le beta best\n  }\n  maan lo profit = [-2, 1, -3, 4, -1, 2, 1, -5, 4]\n  chillao \"Daily profit:\", profit\n  chillao \"Best streak ka total:\", max_subarray(profit)\nkhatam tata bye bye\n"
 },
 {
  "group": "dsa",
  "key": "dsa-14_dijkstra",
  "title": "dijkstra",
  "src": "// Dijkstra — shortest distance (Mumbai local route planner)\nshuru karte hai\n  maan lo graph = {\n    Churchgate: { Dadar: 10, Bandra: 25 },\n    Dadar: { Bandra: 8, Kurla: 12 },\n    Bandra: { Andheri: 9 },\n    Kurla: { Andheri: 6 },\n    Andheri: { }\n  }\n\n  jugaad dijkstra(start) {\n    maan lo dist = {}\n    har ek station mein graph { dist[station] = anant }\n    dist[start] = 0\n    maan lo pending = chaabiyan(graph)\n    jab tak hai jaan pending {\n      // sabse kam distance wala station chuno\n      maan lo best_i = 0\n      har ek i, s mein pending { scene ye hai dist[s] < dist[pending[best_i]] { best_i = i } }\n      maan lo u = hatao(pending, best_i)\n      har ek v, w mein graph[u] {\n        scene ye hai dist[u] + w < dist[v] { dist[v] = dist[u] + w }\n      }\n    }\n    le beta dist\n  }\n\n  har ek station, d mein dijkstra(\"Churchgate\") {\n    chillao station + \": \" + d + \" min\"\n  }\nkhatam tata bye bye\n"
 }
];

export interface ConceptCard {
  number: number
  title: string
  analogyTag: string
  beginnerSummary: string
  advancedSummary: string
  formula?: string
}

export const LEARN_CONCEPTS: ConceptCard[] = [
  {
    number: 1,
    title: 'Deadlock',
    analogyTag: 'Gridlock in the Bank',
    beginnerSummary:
      'A permanent freeze where two or more programs are stuck waiting for resources held by each other—like two borrowers who both need one more dollar to finish their project and pay back the bank, but neither can finish.',
    advancedSummary:
      'A state where a set of processes is permanently blocked because each process holds a resource and waits for another resource acquired by some other process in the same set (mutual exclusion, hold-and-wait, no preemption, circular wait).',
  },
  {
    number: 2,
    title: 'Deadlock Avoidance',
    analogyTag: 'Smart Lending Policy',
    beginnerSummary:
      'Checking ahead before handing out resources. Instead of reacting after programs freeze, the operating system asks: "If I give this out now, is there still a guaranteed way everyone can finish?"',
    advancedSummary:
      'Dynamic resource-allocation policy requiring a priori knowledge of each process’s maximum claim. Every allocation request is checked to ensure the resulting system state remains safe.',
  },
  {
    number: 3,
    title: "Banker's Algorithm",
    analogyTag: 'The Cautious Banker',
    beginnerSummary:
      'Invented by Edsger Dijkstra in 1965. Just like a small-town banker never lends out so much cash that no customer can finish their project and repay their loan, the OS never grants a request that leaves the system unsafe.',
    advancedSummary:
      'A resource allocation and deadlock avoidance algorithm (Dijkstra, 1965) combining the Safety Algorithm (O(m·n²)) and the Resource-Request Algorithm to maintain the system within the set of safe states.',
  },
  {
    number: 4,
    title: 'Process',
    analogyTag: 'Bank Customer',
    beginnerSummary:
      'A running program (labeled P0, P1, P2...) that borrows system resources while it works, and returns all of them when it finishes.',
    advancedSummary:
      'An active execution entity Pi (i ∈ {0..n-1}) with declared maximum resource claims Max[i] and current holdings Allocation[i].',
  },
  {
    number: 5,
    title: 'Resource Types',
    analogyTag: 'Currencies / Vault Items',
    beginnerSummary:
      'Different kinds of limited supplies the OS manages—such as CPU cores (A), memory blocks (B), or printer/GPU slots (C). You cannot trade CPU cores for memory.',
    advancedSummary:
      'Distinct resource classes Rj (j ∈ {0..m-1}), each having a finite number of identical instances Total[j].',
  },
  {
    number: 6,
    title: 'Allocation Matrix',
    analogyTag: 'Loans Already Handed Out',
    beginnerSummary:
      'A table showing how many units of each resource every process is currently holding right now.',
    advancedSummary:
      'An n × m matrix where Allocation[i][j] denotes the number of instances of resource Rj currently allocated to process Pi.',
  },
  {
    number: 7,
    title: 'Maximum Matrix',
    analogyTag: 'Approved Credit Limit',
    beginnerSummary:
      'The maximum total amount of each resource a process promises it will ever need at once during its entire run.',
    advancedSummary:
      'An n × m matrix where Max[i][j] specifies the maximum total demand of process Pi for resource Rj (0 ≤ Allocation[i][j] ≤ Max[i][j]).',
  },
  {
    number: 8,
    title: 'Available Vector',
    analogyTag: 'Cash Left in the Vault',
    beginnerSummary:
      'The free resources currently sitting in the shared OS pool, ready to be handed out right now.',
    advancedSummary:
      'A length-m vector where Available[j] is the number of unallocated instances of resource Rj currently free in the pool.',
    formula: 'Available[j] = Total[j] - Σ Allocation[i][j]',
  },
  {
    number: 9,
    title: 'Need Matrix',
    analogyTag: 'Remaining Cash Required',
    beginnerSummary:
      'How many more units each process still needs before it can finish its job and give everything back.',
    advancedSummary:
      'An n × m matrix representing the remaining potential request of each process before completion.',
    formula: 'Need[i][j] = Max[i][j] - Allocation[i][j]',
  },
  {
    number: 10,
    title: 'Safe State',
    analogyTag: 'Everyone Can Repay',
    beginnerSummary:
      'A healthy state where the bank has enough free resources to help at least one process finish, collect its returned resources, then help the next, until every process completes.',
    advancedSummary:
      'A system state in which there exists at least one safe sequence ⟨P_i1, P_i2, ..., P_in⟩ satisfying Need[i_k] ≤ Available + Σ_{r<k} Allocation[i_r] for every k.',
  },
  {
    number: 11,
    title: 'Unsafe State',
    analogyTag: 'Risky Vault Level',
    beginnerSummary:
      'A warning state where the bank cannot guarantee everyone can finish if they all demand their full loan limits. Crucial: an unsafe state is NOT a deadlock yet—it means deadlock could happen!',
    advancedSummary:
      'A state with no valid safe sequence. Unsafe ⊄ Deadlock: deadlock is avoidable only if processes happen not to request their full Need; if they do, circular blocking occurs.',
  },
  {
    number: 12,
    title: 'Safe Sequence',
    analogyTag: 'Guaranteed Completion Order',
    beginnerSummary:
      'A specific order of processes (like P1 → P3 → P0 → P2 → P4) proving that everyone can finish one after another without getting stuck. Many scenarios have more than one valid safe sequence!',
    advancedSummary:
      'An ordered permutation of all n processes demonstrating step-by-step feasibility of completion via monotonic Work growth (Work ← Work + Allocation[i]).',
  },
]

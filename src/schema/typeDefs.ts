export const typeDefs = /* GraphQL */ `
  """
  A recurring daily habit and its daily target.
  """
  type Habit {
    id: ID!
    title: String!
    targetPerDay: Int!
    unit: String!
    isActive: Boolean!
  }

  """
  A single progress entry for a habit on a specific day.
  """
  type HabitLog {
    id: ID!
    habitId: ID!
    habit: Habit!
    date: String!
    amount: Float!
    note: String
  }

  enum WorkoutType {
    RUNNING
    CYCLING
    STRENGTH
    YOGA
    SWIMMING
    OTHER
  }

  """
  A completed workout session.
  """
  type WorkoutSession {
    id: ID!
    date: String!
    type: WorkoutType!
    durationMinutes: Int!
    calories: Int!
    notes: String
  }

  """
  Progress for a single habit on the requested day.
  """
  type HabitDayProgress {
    habit: Habit!
    amount: Float!
    targetPerDay: Int!
    completed: Boolean!
  }

  """
  Aggregated habit and workout data for one day.
  """
  type DailySummary {
    date: String!
    habits: [HabitDayProgress!]!
    workouts: [WorkoutSession!]!
    completedHabitCount: Int!
    totalHabitCount: Int!
    """
    Fraction between 0 and 1.
    """
    habitCompletionRate: Float!
    totalWorkoutMinutes: Int!
    totalCalories: Int!
  }

  input CreateHabitInput {
    title: String!
    targetPerDay: Int!
    unit: String!
    isActive: Boolean = true
  }

  input LogHabitProgressInput {
    habitId: ID!
    date: String!
    amount: Float!
    note: String
  }

  input AddWorkoutInput {
    date: String!
    type: WorkoutType!
    durationMinutes: Int!
    calories: Int = 0
    notes: String
  }

  type Query {
    habits(activeOnly: Boolean): [Habit!]!
    habitLogs(from: String, to: String, habitId: ID): [HabitLog!]!
    workouts(type: WorkoutType, limit: Int, offset: Int): [WorkoutSession!]!
    dailySummary(date: String!): DailySummary!
  }

  type Mutation {
    createHabit(input: CreateHabitInput!): Habit!
    logHabitProgress(input: LogHabitProgressInput!): HabitLog!
    addWorkout(input: AddWorkoutInput!): WorkoutSession!
    deleteWorkout(id: ID!): WorkoutSession!
  }
`;

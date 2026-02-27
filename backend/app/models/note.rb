class Note < ApplicationRecord
  belongs_to :user
  belongs_to :notebook

  has_many :note_tags, dependent: :destroy
  has_many :tags, through: :note_tags
  has_many :reminders, dependent: :destroy
  has_many :shortcuts, dependent: :destroy

  validates :title, presence: true
end

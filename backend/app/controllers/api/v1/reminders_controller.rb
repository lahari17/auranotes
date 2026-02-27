class Api::V1::RemindersController < ApplicationController
  before_action :authenticate_user!
  before_action :set_reminder, only: [:destroy]

  def index
    render json: current_user.reminders.includes(:note).order(remind_at: :asc), include: :note
  end

  def create
    @reminder = current_user.reminders.build(reminder_params)
    if @reminder.save
      render json: @reminder, status: :created
    else
      render json: { errors: @reminder.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    @reminder.destroy
    head :no_content
  end

  private

  def set_reminder
    @reminder = current_user.reminders.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Reminder not found' }, status: :not_found
  end

  def reminder_params
    params.require(:reminder).permit(:note_id, :remind_at)
  end
end
